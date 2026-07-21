import {
  Component,
  AfterViewInit,
  ViewChild,
  Input,
  SimpleChanges,
  OnChanges
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ToolbarComponent } from '../toolbar/toolbar.component';
import { CanvasComponent } from '../canvas/canvas.component';
import { CanvasTexture } from 'three';
import { MugService } from '../../services/mug-service';
import { Mug3dObjectSchema } from '../../../schemas/thee-objects';

type CanvasImage = {
  img: HTMLImageElement;
  x: number;
  y: number;
  width: number;
  height: number;
};

@Component({
  selector: 'div[drawn-screen-component]',
  standalone: true,
  imports: [CommonModule, ToolbarComponent, CanvasComponent],
  templateUrl: './drawn-screen.component.html',
  styleUrls: ['./drawn-screen.component.scss'],
})
export class DrawnScreenComponent implements AfterViewInit, OnChanges {

  onAddImage($event: Event) {
    const input = $event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.canvasComponent.addImage(input.files[0]);
  }

  @ViewChild(CanvasComponent) canvasComponent!: CanvasComponent;

  @Input() mug!: Mug3dObjectSchema | null;

  texture!: CanvasTexture;

  private textureReady = false;

  private images: CanvasImage[] = [];

  private activeImageIndex: number | null = null;

  private dragOffset = { x: 0, y: 0 };

  constructor(private mugService: MugService) { }

  ngAfterViewInit(): void {
    const canvas = this.canvasComponent.getCanvas();

    this.texture = new CanvasTexture(canvas);
    this.textureReady = true;

    this.tryApplyTexture();

    this.canvasComponent.onDraw = () => {
      this.texture.needsUpdate = true;
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mug']) {
      this.tryApplyTexture();
    }
  }

  private tryApplyTexture() {
    if (!this.mug || !this.textureReady) return;

    this.mugService.setPrintTexture(this.mug, this.texture);
  }


  onUndo(): void {
    this.canvasComponent.undo();
    this.texture.needsUpdate = true;
  }

  onClear(): void {
    this.canvasComponent.clear();
    this.texture.needsUpdate = true;
  }

  onDownload(): void {
    this.canvasComponent.download();
  }
}