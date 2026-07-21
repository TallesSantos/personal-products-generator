import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  HostListener,
  NgZone,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DrawingService } from '../../services/drawing.service';
import { Point, DrawingState, Tool } from '../../../schemas/drawing.models';
import { Subscription } from 'rxjs';

const SHAPE_TOOLS: ReadonlySet<Tool> = new Set(['line', 'rect', 'circle', 'arrow']);

type CanvasImage = {
  img: HTMLImageElement;
  x: number;
  y: number;
  width: number;
  height: number;
};

@Component({
  selector: 'app-canvas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.scss'],
})
export class CanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mainCanvas') mainCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('previewCanvas') previewCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('canvasWrapper') wrapperRef!: ElementRef<HTMLDivElement>;

  getCanvas(): HTMLCanvasElement {
    return this.mainCanvasRef.nativeElement;
  }

  private ctx!: CanvasRenderingContext2D;
  private pCtx!: CanvasRenderingContext2D;
  private state!: DrawingState;
  private stateSub!: Subscription;

  private drawing = false;
  private startPoint: Point = { x: 0, y: 0 };

  private images: CanvasImage[] = [];
  private activeImageIndex: number | null = null;
  private dragOffset = { x: 0, y: 0 };

  // 🔥 mantém desenho base (strokes)
  private baseImageData: ImageData | null = null;

  onDraw?: () => void;

  cursorStyle = 'crosshair';
  mousePos: Point = { x: 0, y: 0 };

  private isBrowser: boolean;

  constructor(
    private drawingService: DrawingService,
    private zone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.ctx = this.mainCanvasRef.nativeElement.getContext('2d')!;
    this.pCtx = this.previewCanvasRef.nativeElement.getContext('2d')!;

    this.stateSub = this.drawingService.state$.subscribe(s => {
      this.state = s;
      this.updateCursor();
    });

    this.resizeCanvases();
  }

  ngOnDestroy(): void {
    this.stateSub?.unsubscribe();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resizeCanvases();
  }

  private resizeCanvases(): void {
    const canvas = this.mainCanvasRef.nativeElement;
    const preview = this.previewCanvasRef.nativeElement;
    const wrapper = this.wrapperRef.nativeElement;

    // 🔥 usa a resolução real da tela para o traço não sair borrado/pixelado
    const dpr = window.devicePixelRatio || 1;
    const width = wrapper.clientWidth;
    const height = wrapper.clientHeight;

    canvas.width = preview.width = width * dpr;
    canvas.height = preview.height = height * dpr;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private updateCursor(): void {
    if (this.state.tool === 'eraser') this.cursorStyle = 'cell';
    else this.cursorStyle = 'crosshair';
  }

  private getPoint(event: MouseEvent | TouchEvent): Point {
    const rect = this.mainCanvasRef.nativeElement.getBoundingClientRect();
    return this.drawingService.getEventPoint(event, rect);
  }

  private isShapeTool(tool: Tool): boolean {
    return SHAPE_TOOLS.has(tool);
  }

  private applyBrushStyle(ctx: CanvasRenderingContext2D): void {
    const { tool, color, size } = this.state;
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.fillStyle = color;
    ctx.lineWidth = tool === 'eraser' ? size * 3 : size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  // =====================
  // INTERAÇÃO
  // =====================

  onMouseDown(e: MouseEvent): void { this.startDrawing(e); }
  onMouseMove(e: MouseEvent): void { this.continueDrawing(e); }
  onMouseUp(e: MouseEvent): void { this.endDrawing(e); }
  onMouseLeave(e: MouseEvent): void { if (this.drawing) this.endDrawing(e); }

  onTouchStart(e: TouchEvent): void { e.preventDefault(); this.startDrawing(e); }
  onTouchMove(e: TouchEvent): void { e.preventDefault(); this.continueDrawing(e); }
  onTouchEnd(e: TouchEvent): void { this.endDrawing(e); }

  private startDrawing(e: MouseEvent | TouchEvent): void {
    const point = this.getPoint(e);

    const index = this.findImageAtPoint(point);

    // 🔥 PRIORIDADE: imagem
    if (index !== null) {
      this.activeImageIndex = index;

      const img = this.images[index];
      this.dragOffset.x = point.x - img.x;
      this.dragOffset.y = point.y - img.y;

      return;
    }

    this.activeImageIndex = null;

    // 🔥 DESENHO
    this.drawing = true;
    this.startPoint = point;

    this.drawingService.pushHistory(
      this.mainCanvasRef.nativeElement.toDataURL()
    );

    // 🔥 ferramentas de forma (linha/retângulo/elipse/seta) usam preview + commit
    if (this.isShapeTool(this.state.tool)) return;

    this.applyBrushStyle(this.ctx);
    this.ctx.beginPath();
    this.ctx.moveTo(point.x, point.y);
  }

  private continueDrawing(e: MouseEvent | TouchEvent): void {
    const point = this.getPoint(e);

    // 🔥 DRAG DE IMAGEM
    if (this.activeImageIndex !== null) {
      const img = this.images[this.activeImageIndex];

      img.x = point.x - this.dragOffset.x;
      img.y = point.y - this.dragOffset.y;

      this.redraw();
      return;
    }

    // 🔥 DESENHO
    if (!this.drawing) return;

    if (this.isShapeTool(this.state.tool)) {
      const preview = this.previewCanvasRef.nativeElement;

      this.drawingService.drawShape(
        this.pCtx,
        this.state.tool,
        this.startPoint,
        point,
        this.state.color,
        this.state.size,
        this.state.fill,
        { width: preview.clientWidth, height: preview.clientHeight }
      );
      return;
    }

    this.ctx.lineTo(point.x, point.y);
    this.ctx.stroke();

    this.onDraw?.();
  }

  private endDrawing(e: MouseEvent | TouchEvent): void {
    if (this.activeImageIndex !== null) {
      this.activeImageIndex = null;
      return;
    }

    if (!this.drawing) return;

    this.drawing = false;

    if (this.isShapeTool(this.state.tool)) {
      const point = this.getPoint(e);
      const preview = this.previewCanvasRef.nativeElement;

      // 🔥 aplica a forma final no canvas principal e limpa o preview
      this.drawingService.drawShape(
        this.ctx,
        this.state.tool,
        this.startPoint,
        point,
        this.state.color,
        this.state.size,
        this.state.fill
      );

      this.pCtx.clearRect(0, 0, preview.clientWidth, preview.clientHeight);
    }

    // 🔥 salva estado base (sem imagens)
    this.baseImageData = this.ctx.getImageData(
      0,
      0,
      this.mainCanvasRef.nativeElement.width,
      this.mainCanvasRef.nativeElement.height
    );

    this.onDraw?.();
  }

  // =====================
  // IMAGENS
  // =====================

  addImage(file: File) {
    const img = new Image();

    img.onload = () => {
      const scale = 0.3;

      this.images.push({
        img,
        x: 50,
        y: 50,
        width: img.width * scale,
        height: img.height * scale
      });

      this.redraw();
    };

    img.src = URL.createObjectURL(file);
  }

  private redraw() {
    const canvas = this.mainCanvasRef.nativeElement;

    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 🔥 restaura desenho
    if (this.baseImageData) {
      this.ctx.putImageData(this.baseImageData, 0, 0);
    }

    // 🔥 desenha imagens por cima
    for (const image of this.images) {
      this.ctx.drawImage(
        image.img,
        image.x,
        image.y,
        image.width,
        image.height
      );
    }

    this.onDraw?.();
  }

  private findImageAtPoint(point: Point): number | null {
    for (let i = this.images.length - 1; i >= 0; i--) {
      const img = this.images[i];

      if (
        point.x >= img.x &&
        point.x <= img.x + img.width &&
        point.y >= img.y &&
        point.y <= img.y + img.height
      ) {
        return i;
      }
    }

    return null;
  }

  // =====================
  // ACTIONS
  // =====================

  undo(): void {
    const prev = this.drawingService.popHistory();
    if (!prev) return;

    const img = new Image();
    img.src = prev;

    img.onload = () => {
      const canvas = this.getCanvas();

      this.ctx.clearRect(0, 0, canvas.width, canvas.height);
      // 🔥 a imagem salva tem o tamanho em pixels reais do canvas (com DPR);
      // desenha no tamanho CSS para respeitar a escala aplicada ao contexto
      this.ctx.drawImage(img, 0, 0, canvas.clientWidth, canvas.clientHeight);

      this.baseImageData = this.ctx.getImageData(
        0,
        0,
        this.getCanvas().width,
        this.getCanvas().height
      );

      this.onDraw?.();
    };
  }

  clear(): void {
    this.drawingService.pushHistory(this.getCanvas().toDataURL());

    this.ctx.clearRect(0, 0, this.getCanvas().width, this.getCanvas().height);
    this.baseImageData = null;

    this.onDraw?.();
  }

  download(): void {
    const tmp = document.createElement('canvas');
    tmp.width = this.getCanvas().width;
    tmp.height = this.getCanvas().height;

    const t = tmp.getContext('2d')!;
    t.fillStyle = '#ffffff';
    t.fillRect(0, 0, tmp.width, tmp.height);
    t.drawImage(this.getCanvas(), 0, 0);

    const a = document.createElement('a');
    a.download = 'desenho.png';
    a.href = tmp.toDataURL();
    a.click();
  }
}