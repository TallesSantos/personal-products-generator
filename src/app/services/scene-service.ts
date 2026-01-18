import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

@Injectable({
  providedIn: 'root',
})
export class SceneService {

public sceneFactory = {
   build(objects: THREE.Object3D[]): void {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f0f0);

  /* Camera */
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 2, 6);

  for(let object of objects){
    scene.add(object);
  }

  /* Renderer */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    /* Controls */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    /* Lights */
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    /* Loop */
    function animate() {
      controls.update();
      renderer.render(scene, camera);
    }

    renderer.setAnimationLoop(animate);
  }
}
}
