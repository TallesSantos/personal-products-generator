import * as THREE from 'three';

export interface PrintableLimitsSchema {
  minAngle: number
  maxAngle: number
  minY: number
  maxY: number
}

export interface MugDimensionSchema {
  radiusTop: number, radiusBottom: number, height: number, radialSegments: number, heightSegments: number, openEnded: boolean
}

export interface MugStateSchema {
  mugDimensions: MugDimensionSchema,
  printableLimits: PrintableLimitsSchema
  color: number,
  stickers: Sticker3dObjectSchema[],
  editSticker: (stickerId: number, newState: StickerStateSchema) => void
}

export interface Mug3dObjectSchema {
  state: MugStateSchema
  object: THREE.Group
}

export interface StickerStateSchema {
  fileName: string,
  angle: number,
  width: number,
  y: number,
  height: number
}

export interface Sticker3dObjectSchema {
  mug: Mug3dObjectSchema,
  state: StickerStateSchema
  object: THREE.Mesh
  rebuild: (sticker: StickerStateSchema) => void
}