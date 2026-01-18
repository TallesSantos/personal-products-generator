import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Mug3dObjectSchema, MugStateSchema } from '../../schemas/thee-objects';


@Injectable({
  providedIn: 'root',
})
export class MugService {

public mugFactory = {

 build(): Mug3dObjectSchema{
  /* Mug group */
  const mugState: MugStateSchema = {
      printableLimits: {
        minAngle: -Math.PI,
        maxAngle: Math.PI,
        minY: -0.7,
        maxY: 0.7
      },
      mugDimensions: {
        radiusTop: 1,
        radiusBottom: 1,
        height: 2,
        radialSegments: 64,
        heightSegments: 1,
        openEnded: true,
      },
      color: 0xffffff
  }

  /* Base body */
  const mugBodyGeometry = new THREE.CylinderGeometry(mugState.mugDimensions.radiusTop, mugState.mugDimensions.radiusBottom, mugState.mugDimensions.height, mugState.mugDimensions.radialSegments, mugState.mugDimensions.heightSegments,mugState.mugDimensions.openEnded);
  const mugBody = new THREE.Mesh(
    mugBodyGeometry,
    new THREE.MeshStandardMaterial({ color: mugState.color })
  );

  const CANECA_RAIO = mugBodyGeometry.parameters.radiusTop;

  /* Printable area */
  const PRINT_OFFSET = 0.002;

  const printArea = new THREE.Mesh(
    new THREE.CylinderGeometry(
      CANECA_RAIO + PRINT_OFFSET,
      CANECA_RAIO + PRINT_OFFSET,
      1.4,
      64,
      1,
      true
    ),
    new THREE.MeshStandardMaterial({ visible: false })
  );


  /* Bottom */
  const bottom = new THREE.Mesh(
    new THREE.CircleGeometry(1, 64),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = -1;

  /* Handle */
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.12, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  handle.position.set(1.1, 0, 0);
  handle.rotation.z = Math.PI / 2;



const mug: Mug3dObjectSchema = {
    state: mugState,
   object: new THREE.Group()
  };
  mug.object.add(mugBody);
  mug.object.add(printArea);
  mug.object.add(bottom);
  mug.object.add(handle);
return mug;
},
 addSticker(mug:Mug3dObjectSchema,stickerGroup:THREE.Group){
 mug.object.add(stickerGroup);}
}

}




