import { Component, ElementRef, OnInit, ViewChild, PLATFORM_ID, Inject, AfterViewInit  } from '@angular/core';
import { FisicalEngine } from '../../../services/fisical-engine';
import { isPlatformBrowser } from '@angular/common';


@Component({
  selector: 'div[app-personalization-page]',
  imports: [],
  templateUrl: './personalization-page.html',
  styleUrl: './personalization-page.css',
})
export class PersonalizationPage implements OnInit, AfterViewInit {

  protected mugId = 'mug';

  @ViewChild('renderCanvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  constructor(  @Inject(PLATFORM_ID) private platformId: object, protected fisicalEngine: FisicalEngine){}

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.fisicalEngine.init(this.canvasRef.nativeElement);
    this.fisicalEngine.createMug();
  }

  ngOnInit(): void {
    this.mug = this.fisicalEngine.createMug();
  }

}
