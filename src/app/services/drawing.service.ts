import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DrawingState, Tool, BrushSize, Point, DEFAULT_FONT } from '../../schemas/drawing.models';
import { CanvasTexture } from 'three';

@Injectable({ providedIn: 'root' })
export class DrawingService {
  private readonly initialState: DrawingState = {
    tool: 'pen',
    color: '#1a1a1a',
    size: 2,
    fill: false,
    opacity: 1,
    font: DEFAULT_FONT,
  };

  private texture?: CanvasTexture;

  setTexture(texture: CanvasTexture) {
    this.texture = texture;
  }

  private stateSubject = new BehaviorSubject<DrawingState>({ ...this.initialState });
  state$ = this.stateSubject.asObservable();

  private historySubject = new BehaviorSubject<string[]>([]);
  history$ = this.historySubject.asObservable();

  get state(): DrawingState {
    return this.stateSubject.getValue();
  }

  setTool(tool: Tool): void {
    this.stateSubject.next({ ...this.state, tool });
  }

  setColor(color: string): void {
    this.stateSubject.next({ ...this.state, color });
  }

  setSize(size: BrushSize): void {
    this.stateSubject.next({ ...this.state, size });
  }

  setFill(fill: boolean): void {
    this.stateSubject.next({ ...this.state, fill });
  }

  setOpacity(opacity: number): void {
    this.stateSubject.next({ ...this.state, opacity });
  }

  setFont(font: string): void {
    this.stateSubject.next({ ...this.state, font });
  }

  pushHistory(dataUrl: string): void {
    const history = this.historySubject.getValue();
    const next = [...history, dataUrl];
    if (next.length > 30) next.shift();
    this.historySubject.next(next);
  }

  popHistory(): string | undefined {
    const history = this.historySubject.getValue();
    if (history.length === 0) return undefined;
    const prev = history[history.length - 1];
    this.historySubject.next(history.slice(0, -1));
    return prev;
  }

  canUndo(): boolean {
    return this.historySubject.getValue().length > 0;
  }

  getEventPoint(event: MouseEvent | TouchEvent, rect: DOMRect): Point {
    if (event instanceof TouchEvent) {
      const touch = event.touches[0] || event.changedTouches[0];
      return {
        x: Math.round(touch.clientX - rect.left),
        y: Math.round(touch.clientY - rect.top),
      };
    }
    return {
      x: Math.round((event as MouseEvent).clientX - rect.left),
      y: Math.round((event as MouseEvent).clientY - rect.top),
    };
  }

  drawShape(
    ctx: CanvasRenderingContext2D,
    tool: Tool,
    start: Point,
    end: Point,
    color: string,
    size: number,
    fill: boolean,
    clear?: { width: number; height: number }
  ): void {
    if (clear) ctx.clearRect(0, 0, clear.width, clear.height);

    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.fillStyle = color;
    ctx.lineWidth = tool === 'eraser' ? size * 3 : size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();

    switch (tool) {
      case 'line':
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        this.toggleNeedsUpdate(true);
        break;

      case 'rect':
        ctx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
        if (fill) ctx.fill();
        ctx.stroke();
        this.toggleNeedsUpdate(true);
        break;

      case 'circle': {
        const rx = Math.abs(end.x - start.x) / 2;
        const ry = Math.abs(end.y - start.y) / 2;
        const cx = Math.min(start.x, end.x) + rx;
        const cy = Math.min(start.y, end.y) + ry;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        if (fill) ctx.fill();
        ctx.stroke();
        this.toggleNeedsUpdate(true);
        break;
      }

      case 'arrow': {
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const headLen = 14 + size;
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(
          end.x - headLen * Math.cos(angle - 0.4),
          end.y - headLen * Math.sin(angle - 0.4)
        );
        ctx.lineTo(
          end.x - headLen * Math.cos(angle + 0.4),
          end.y - headLen * Math.sin(angle + 0.4)
        );
        ctx.closePath();
        ctx.fill();
        this.toggleNeedsUpdate(true);
        break;
      }
    }
  }

  toggleNeedsUpdate(value: boolean) {
    if (this.texture) {
      this.texture.needsUpdate = value;
    }
  }
}
