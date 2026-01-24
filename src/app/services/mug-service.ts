import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { Mug3dObjectSchema, MugStateSchema, Sticker3dObjectSchema } from '../../schemas/thee-objects';

@Injectable({
  providedIn: 'root',
})
export class MugService {

  public mugFactory = {

    build(): Mug3dObjectSchema {

      /* ===================== STATE ===================== */
      const HANDLE_LIMIT = 0.5
      const mugState: MugStateSchema = {
        printableLimits: {
          minAngle: -Math.PI + HANDLE_LIMIT,
          maxAngle: Math.PI - HANDLE_LIMIT,
          minY: -0.8,
          maxY: 0.8
        },
        mugDimensions: {
          radiusTop: 1,
          radiusBottom: 1,
          height: 2,
          radialSegments: 64,
          heightSegments: 1,
          openEnded: true
        },
        color: 0xffffff,
        stickers: [],
        editSticker: function (id, newState) {
          this.stickers[id].rebuild(newState);
        }
      };

      const {
        radiusTop,
        radiusBottom,
        height,
        radialSegments,
        heightSegments
      } = mugState.mugDimensions;

      /* ===================== PARÂMETROS FÍSICOS ===================== */

      const WALL_THICKNESS = 0.08;

      const innerRadiusTop = radiusTop - WALL_THICKNESS;
      const innerRadiusBottom = radiusBottom - WALL_THICKNESS;

      /* ===================== MATERIAL ===================== */

      const mugMaterial = new THREE.MeshPhysicalMaterial({
        color: mugState.color,
        roughness: 0.25,
        metalness: 0.0,
        clearcoat: 0.4,
        clearcoatRoughness: 0.15
      });

      /* ===================== CORPO DA CANECA ===================== */

      const outerWall = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radiusTop,
          radiusBottom,
          height,
          radialSegments,
          heightSegments,
          true
        ),
        mugMaterial
      );

      const innerWallGeometry = new THREE.CylinderGeometry(
        innerRadiusTop,
        innerRadiusBottom,
        height - WALL_THICKNESS,
        radialSegments,
        heightSegments,
        true
      );
      innerWallGeometry.scale(-1, 1, 1);
      const innerWall = new THREE.Mesh(innerWallGeometry, mugMaterial);

      const bottomGeometry = new THREE.CylinderGeometry(
        innerRadiusBottom,
        radiusBottom,
        WALL_THICKNESS,
        radialSegments
      );
      bottomGeometry.translate(0, -height / 2 + WALL_THICKNESS / 2, 0);
      const bottom = new THREE.Mesh(bottomGeometry, mugMaterial);

      const topRimOuterGeometry = new THREE.RingGeometry(
        innerRadiusTop,
        radiusTop,
        radialSegments
      );
      topRimOuterGeometry.rotateX(-Math.PI / 2);
      topRimOuterGeometry.translate(0, height / 2, 0);
      const topRimOuter = new THREE.Mesh(topRimOuterGeometry, mugMaterial);

      const topRimInnerGeometry = new THREE.RingGeometry(
        innerRadiusTop,
        radiusTop,
        radialSegments
      );
      topRimInnerGeometry.rotateX(Math.PI / 2);
      topRimInnerGeometry.translate(0, height / 2, 0);
      const topRimInner = new THREE.Mesh(topRimInnerGeometry, mugMaterial);

      /* ===================== ÁREA DE IMPRESSÃO ===================== */

      const PRINT_OFFSET = 0.002;
      const printArea = new THREE.Mesh(
        new THREE.CylinderGeometry(
          radiusTop + PRINT_OFFSET,
          radiusTop + PRINT_OFFSET,
          1.4,
          radialSegments,
          1,
          true
        ),
        new THREE.MeshStandardMaterial({ visible: false })
      );

      /* ===================== ALÇA OCA + SEM INVADIR A CANECA ===================== */
      //TODO tirar parte interna da alça na caneca
      const HANDLE_RADIUS = 0.6;      // raio do arco
      const HANDLE_THICKNESS = 0.12;  // espessura externa
      const HANDLE_WALL = 0.04;       // espessura da porcelana da alça
      const HANDLE_GAP = 0.02;        // folga física entre alça e corpo

      const handleOuterGeometry = new THREE.TorusGeometry(
        HANDLE_RADIUS,
        HANDLE_THICKNESS,
        16,
        64
      );

      const handleInnerGeometry = new THREE.TorusGeometry(
        HANDLE_RADIUS,
        HANDLE_THICKNESS - HANDLE_WALL,
        16,
        64
      );

      // Inverte as normais internas (cria o vazio)
      handleInnerGeometry.scale(-1, 1, 1);

      const handleOuter = new THREE.Mesh(handleOuterGeometry, mugMaterial);
      const handleInner = new THREE.Mesh(handleInnerGeometry, mugMaterial);

      const handleGroup = new THREE.Group();
      handleGroup.add(handleOuter, handleInner);

      /*
        POSICIONAMENTO FÍSICO CORRETO:

        raio externo da caneca
        + espessura da parede
        + espessura da alça
        + folga

        Isso garante que:
        → a alça nunca cruza o volume interno
      */
      const handleOffset =
        radiusTop +
        HANDLE_THICKNESS +
        HANDLE_GAP;

      handleGroup.position.set(0, 0, -handleOffset);

      // orientação correta de alça
      handleGroup.rotation.x = Math.PI / 2;
      // 2️⃣ deixa a alça em pé (vertical)
      handleGroup.rotation.y = Math.PI / 2;

      /* ===================== GROUP FINAL ===================== */

      const mugGroup = new THREE.Group();

      mugGroup.add(
        outerWall,
        innerWall,
        bottom,
        topRimOuter,
        topRimInner,
        printArea,
        handleGroup
      );

      const mug: Mug3dObjectSchema = {
        state: mugState,
        object: mugGroup
      };

      return mug;
    },

    addSticker(mug: Mug3dObjectSchema, sticker: Sticker3dObjectSchema) {
      mug.state.stickers.push(sticker)
      mug.object.add(sticker.object);
    },

    removeSticker(mug: Mug3dObjectSchema, index: number) {
      const sticker = mug.state.stickers[index];
      if (!sticker) return;

      // remove da cena
      mug.object.remove(sticker.object);

      // libera GPU
      sticker.object.traverse((child: any) => {
        if (child.geometry) {
          child.geometry.dispose();
        }

        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach((m: any) => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      });

      // remove do estado
      mug.state.stickers.splice(index, 1);
    }

  };

  getPrintableAngleLimits(mug: Mug3dObjectSchema): { min: number, max: number } {
    const radius = mug.state.mugDimensions.radiusTop;
    const arc = 0.05; // 5cm
    const deltaAngle = arc / radius;

    const handleAngle = 0; // alça
    const min = -Math.PI;
    const max = Math.PI - deltaAngle;

    return { min, max };
  }


}
