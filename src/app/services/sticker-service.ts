import { Injectable } from "@angular/core";
import * as THREE from 'three';
import {
  Mug3dObjectSchema,
  Sticker3dObjectSchema,
  StickerStateSchema
} from "../../schemas/thee-objects";
import { getDynamicAngleLimits, getDynamicYLimits } from "./utils/math-util";

@Injectable({ providedIn: 'root' })
export class StickerService {

  buildSticker(mug: Mug3dObjectSchema, file: File): Sticker3dObjectSchema {

    const state: StickerStateSchema = {
      angle: 0,
      width: Math.PI / 3,
      y: 0,
      height: 1.2
    };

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

    const material = new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geometry, material);

    const sticker: Sticker3dObjectSchema = {
      mug,
      state,
      object: mesh
    };

    this.applyTexture(sticker, file);

    return sticker;
  }

  private applyTexture(sticker: Sticker3dObjectSchema, file: File): void {

    const reader = new FileReader();
    const loader = new THREE.TextureLoader();

    reader.onload = () => {
      const url = reader.result as string;

      loader.load(url, texture => {
        texture.colorSpace = THREE.SRGBColorSpace;

        const material = sticker.object.material as THREE.MeshStandardMaterial;
        material.map = texture;
        material.needsUpdate = true;
      });
    };

    reader.readAsDataURL(file);
  }

  rebuildSticker(sticker: Sticker3dObjectSchema): void {

    const { mug, state, object: mesh } = sticker;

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

    mesh.geometry.dispose();
    mesh.geometry = newGeometry;

    mesh.position.set(0, state.y, 0);
    mesh.updateMatrixWorld();
  }
}
