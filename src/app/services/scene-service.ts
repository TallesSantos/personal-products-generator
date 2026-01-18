import { Injectable, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';

@Injectable({ providedIn: 'root' })
export class SceneService {
  private isBrowser: boolean;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private ambientLight!: THREE.AmbientLight;
  private directionalLight!: THREE.DirectionalLight;
  private controls: any;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  async init(canvas: HTMLCanvasElement, objects: THREE.Object3D[]) {
    if (!this.isBrowser) return;

    await this.initThree(canvas, objects);
  }

  private async initThree(canvas: HTMLCanvasElement, objects: THREE.Object3D[]) {
    const { OrbitControls } = await import(
      'three/examples/jsm/controls/OrbitControls.js'
    );

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    /* Scene */
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf0f0f0);

     /* === LIGHT SYSTEM (REAL, CONTROLÁVEL) === */

    // Luz base global (remove sombras duras)
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(this.ambientLight);

    // Luz direcional para dar volume e relevo
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.directionalLight.position.set(5, 5, 5);
    this.scene.add(this.directionalLight);


    /* Camera */
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 2, 6);

    /* Renderer */
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true
    });
    this.renderer.setSize(width, height);

    /* Controls */
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    /* Add objects built externally */
    for (const object of objects) {
      this.scene.add(object);
    }

    this.startLoop();
  }

  private startLoop() {
    this.ngZone.runOutsideAngular(() => {
      const animate = () => {
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(animate);
      };

      animate();
    });
  }

  resize(width: number, height: number) {
    if (!this.renderer) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

   /* ================= CONTROLES DE CENA ================= */

  setEnvironmentColor(color: string) {
    if (!this.scene) return;
    this.scene.background = new THREE.Color(color);
  }

  setAmbientLightColor(color: string) {
    if (!this.ambientLight) return;
    this.ambientLight.color.set(color);
  }

  setAmbientLightIntensity(intensity: number) {
    if (!this.ambientLight) return;
    this.ambientLight.intensity = intensity;
  }

  setDirectionalLightColor(color: string) {
    if (!this.directionalLight) return;
    this.directionalLight.color.set(color);
  }

  setDirectionalLightIntensity(intensity: number) {
    if (!this.directionalLight) return;
    this.directionalLight.intensity = intensity;
  }

}
