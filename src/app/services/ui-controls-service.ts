/*
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UiControlsService {


//Mouse events
window.addEventListener('mousedown', (e) => {
  if (!sticker) return;

  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObject(printArea);

  if (hit.length) {
    dragging = true;
    controls.enabled = false;
  }
});

window.addEventListener('mousemove', (e) => {
  if (!dragging || !sticker) return;

  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObject(printArea);

  if (!hit.length) return;

  const p = hit[0].point;

  stickerState.angle = Math.atan2(p.x, p.z);
  stickerState.y = THREE.MathUtils.clamp(p.y, -0.7, 0.7);

  rebuildSticker(stickerState);

  posXInput.value = stickerState.angle / Math.PI;
  posYInput.value = stickerState.y;
});

window.addEventListener('mouseup', () => {
  dragging = false;
  controls.enabled = true;
});

// Painel lateral

const posXInput = document.getElementById('posX');
const posYInput = document.getElementById('posY');
const scaleXInput = document.getElementById('scaleX');
const scaleYInput = document.getElementById('scaleY');

function updateStickerFromPanel() {
  if (!sticker) return;

  stickerState.angle = parseFloat(posXInput.value) * Math.PI;
  stickerState.y = parseFloat(posYInput.value);
  stickerState.width = parseFloat(scaleXInput.value);
  stickerState.height = parseFloat(scaleYInput.value);

  rebuildSticker(stickerState);
}

[posXInput, posYInput, scaleXInput, scaleYInput].forEach(i =>
  i.addEventListener('input', updateStickerFromPanel)
);

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
}
*/
