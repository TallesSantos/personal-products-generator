import { Component, OnInit } from '@angular/core';
import { SceneService } from '../../../services/scene-service';
import { MugService } from '../../../services/mug-service';
import { StickerService } from '../../../services/sticker-service';

@Component({
  selector: 'div[app-personalization-page]',
  imports: [],
  templateUrl: './personalization-page.html',
  styleUrl: './personalization-page.css',
})
export class PersonalizationPage implements OnInit {

  constructor(protected sceneService: SceneService, protected mugService: MugService, stickerService: StickerService){}


  ngOnInit(): void {
    const mug = this.mugService.mugFactory.build();
    this.sceneService.sceneFactory.build([mug.object]);
  }
}
