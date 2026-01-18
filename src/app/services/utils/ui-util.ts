/*import {getDynamicAngleLimits,getDynamicYLimits, getMaxWidthForPosition, getMaxHeightForPosition  } from "../util/dimension"
export function updateDynamicSliders(state, posXInput, posYInput) {
  const a = getDynamicAngleLimits(state);
  const y = getDynamicYLimits(state);

  posXInput.min = a.min / Math.PI;
  posXInput.max = a.max / Math.PI;

  posYInput.min = y.min;
  posYInput.max = y.max;

  posXInput.value = state.angle / Math.PI;
  posYInput.value = state.y;
}

export function updateDynamicScaleLimits(state) {
  scaleXInput.max = getMaxWidthForPosition(state);
  scaleYInput.max = getMaxHeightForPosition(state);

  scaleXInput.value = state.width;
  scaleYInput.value = state.height;
}
*/