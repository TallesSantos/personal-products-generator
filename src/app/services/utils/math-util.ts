import { PrintableLimitsSchema, StickerStateSchema } from "../../../schemas/thee-objects";

export function getMaxDimensions(sticker: StickerStateSchema, printableLimits: PrintableLimitsSchema) {

const halfAngularSpaceLeft = sticker.angle - printableLimits.minAngle;
  const halfAngularSpaceRight =  printableLimits.maxAngle - sticker.angle;
  const maxWidth = Math.min(halfAngularSpaceLeft, halfAngularSpaceRight) * 2;
  const halfVerticalSpaceUp = printableLimits.maxY - sticker.y;
  const halfVerticalSpaceDown = sticker.y - printableLimits.minY
  const maxHeight = Math.min(halfVerticalSpaceUp, halfVerticalSpaceDown) * 2;

  return { maxWidth, maxHeight };
}

export function getDynamicAngleLimits(state: StickerStateSchema, printableLimits: PrintableLimitsSchema) {
  const half = state.width / 2;

  return {
    min: printableLimits.minAngle + half,
    max: printableLimits.maxAngle - half
  };
}

export function getDynamicYLimits(state: StickerStateSchema, printableLimits: PrintableLimitsSchema) {
  const half = state.height / 2;

  return {
    min: printableLimits.minY + half,
    max: printableLimits.maxY - half
  };
}

export function getMaxWidthForPosition(state: StickerStateSchema, printableLimits: PrintableLimitsSchema ) {
  const distLeft  = state.angle - printableLimits.minAngle;
  const distRight = printableLimits.maxAngle - state.angle;

  return Math.max(0.05, Math.min(distLeft, distRight) * 2);
}

export function getMaxHeightForPosition(state: StickerStateSchema, printableLimits: PrintableLimitsSchema) {
  const distBottom = state.y - printableLimits.minY;
  const distTop    = printableLimits.maxY - state.y;

  return Math.max(0.05, Math.min(distBottom, distTop) * 2);
}
