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
      fileName: file.name,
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
      object: mesh,
      rebuild: (newState: StickerStateSchema) => {
        this.rebuildSticker(mug, sticker, newState);
      }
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

  rebuildSticker(
    mug: Mug3dObjectSchema,
    sticker: Sticker3dObjectSchema,
    newState: StickerStateSchema
  ): void {

    const radius = mug.state.mugDimensions.radiusTop;

    const aLim = getDynamicAngleLimits(newState, mug.state.printableLimits);
    const yLim = getDynamicYLimits(newState, mug.state.printableLimits);

    // 1. Clamp correto
    newState.angle = THREE.MathUtils.clamp(newState.angle, aLim.min, aLim.max);
    newState.y = THREE.MathUtils.clamp(newState.y, yLim.min, yLim.max);

    const halfW = newState.width / 2;

    // 2. Geometria usa TAMANHO, não posição
    const newGeometry = new THREE.CylinderGeometry(
      radius,
      radius,
      newState.height,          // ← altura física correta
      64,
      1,
      true,
      newState.angle - halfW,
      newState.width
    );

    // 3. Troca segura de geometria
    sticker.object.geometry.dispose();
    sticker.object.geometry = newGeometry;

    // 4. Posição é aplicada no mesh, não na geometria
    sticker.object.position.set(0, newState.y, 0);

    sticker.object.updateMatrixWorld();
  }

  getDimensionsProperties(sticker: Sticker3dObjectSchema): StickerStateSchema {
    return sticker.state
  }

}
