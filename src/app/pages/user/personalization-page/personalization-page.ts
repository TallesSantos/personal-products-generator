import {
  Component,
  AfterViewInit,
  ViewChild,
  ElementRef,
  Inject,
  PLATFORM_ID
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';

import { SceneService } from '../../../services/scene-service';
import { MugService } from '../../../services/mug-service';
import { StickerService } from '../../../services/sticker-service';
import { Mug3dObjectSchema, StickerStateSchema } from '../../../../schemas/thee-objects';

@Component({
  selector: 'div[app-personalization-page]',
  templateUrl: './personalization-page.html',
  styleUrl: './personalization-page.css',
  imports: [FormsModule],
})
export class PersonalizationPage implements AfterViewInit {

  @ViewChild('canvas', { static: true })
  canvas!: ElementRef<HTMLCanvasElement>;

  viewerScale = 100;

  protected mug: Mug3dObjectSchema | null = null;
  private resizeObserver!: ResizeObserver;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    protected sceneService: SceneService,
    protected mugService: MugService,
    protected stickerService: StickerService
  ) { }

  ngAfterViewInit(): void {

    if (!isPlatformBrowser(this.platformId)) return;

    this.mug = this.mugService.mugFactory.build();

    this.sceneService.init(
      this.canvas.nativeElement,
      [this.mug.object]
    );

    this.resizeObserver = new ResizeObserver(entries => {
      const rect = entries[0].contentRect;
      this.sceneService.resize(rect.width, rect.height);
    });

    this.resizeObserver.observe(
      this.canvas.nativeElement.parentElement!
    );
  }

  addSticker(event: Event): void {

    if (!this.mug) return;

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) return;

    const file = input.files[0]; // ← File do DOM (correto)

    const sticker = this.stickerService.buildSticker(
      this.mug,
      file
    );

    this.mugService.mugFactory.addSticker(
      this.mug,
      sticker
    );
  }

  updateStickerAngle(stickerIndex: number, angle: number) {
    const stickerState = this.mug!.state.stickers[0].state;
    this.mug?.state.editSticker(stickerIndex, { ...stickerState, angle });
  }

  updateStickerY(stickerIndex: number, y: number) {
    const stickerState = this.mug!.state.stickers[0].state;
    this.mug?.state.editSticker(stickerIndex, { ...stickerState, y });
  }

  removeSticker(stickerIndex: number) {
    if (this.mug !== null) {
      this.mug.state.stickers = { ...this.mug.state.stickers.filter((_, index) => index !== stickerIndex) };
    }

  }
}
