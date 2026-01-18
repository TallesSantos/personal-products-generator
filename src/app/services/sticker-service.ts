import { Injectable } from "@angular/core";
import * as THREE from 'three';
import { Mug3dObjectSchema, Sticker3dObjectSchema, StickerStateSchema } from "../../schemas/thee-objects";
import { getDynamicAngleLimits, getDynamicYLimits } from "./utils/math-util";
import { File } from "buffer";


@Injectable({ providedIn: 'root' })
export class StickerService {

 buildSticker(mug: Mug3dObjectSchema, file: File): Sticker3dObjectSchema {

  // 1. Cria estado do sticker
  const state: StickerStateSchema = {
    angle: 0,
    width: Math.PI / 3,
    y: 0,
    height: 1.2
  };

  // 2. Cria geometria inicial (dummy)
  const geometry = new THREE.CylinderGeometry(
    mug.state.mugDimensions.radiusTop,
    mug.state.mugDimensions.radiusTop,
    state.height,
    64,
    1,
    true,
    state.angle - state.width / 2,
    state.width
  );

  // 3. Cria material SEM textura ainda
  const material = new THREE.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    side: THREE.DoubleSide
  });

  // 4. Cria mesh definitivo (nunca mais será trocado)
  const mesh = new THREE.Mesh(geometry, material);

  // 5. Cria o sticker de domínio
  const sticker: Sticker3dObjectSchema = {
    mug,
    state,
    object: mesh
  };

  // 6. Carrega a textura de forma assíncrona e aplica depois
  this.applyTexture(sticker, file);

  return sticker;
 }
private applyTexture(sticker: Sticker3dObjectSchema, file: File): void {

  const reader = new FileReader();
  const loader = new THREE.TextureLoader();

  reader.onload = () => {
    loader.load(reader.result as string, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;

      const material = sticker.object.material as THREE.MeshStandardMaterial;
      material.map = texture;
      material.needsUpdate = true;
    });
  };

  reader.readAsDataURL(file as Blob);
}

  rebuildSticker(sticker: Sticker3dObjectSchema): void {

    const mug = sticker.mug;
    const state = sticker.state;
    const mesh = sticker.object;

    const radius = mug.state.mugDimensions.radiusTop;

    const aLim = getDynamicAngleLimits(state, mug.state.printableLimits);
    const yLim = getDynamicYLimits(state, mug.state.printableLimits);

    state.angle = THREE.MathUtils.clamp(state.angle, aLim.min, aLim.max);
    state.y = THREE.MathUtils.clamp(state.y, yLim.min, yLim.max);

    const halfW = state.width / 2;

    const newGeometry = new THREE.CylinderGeometry(
      radius,
      radius,
      state.height,
      64,
      1,
      true,
      state.angle - halfW,
      state.width
    );

    // limpeza correta de GPU
    mesh.geometry.dispose();
    mesh.geometry = newGeometry;

    mesh.position.set(0, state.y, 0);
    mesh.updateMatrixWorld();
  }
}
