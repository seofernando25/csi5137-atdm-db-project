// Camera state -> transform on #world. The stage is the frame; the world moves.

import type { CameraState } from './state';

let worldEl: HTMLElement | null = null;
let stageEl: HTMLElement | null = null;

export function initCamera(world: HTMLElement, stage: HTMLElement): void {
  worldEl = world;
  stageEl = stage;
}

export function applyCamera(cam: CameraState): void {
  if (!worldEl || !stageEl) return;
  worldEl.style.transformOrigin = '0 0';
  worldEl.style.transform =
    `translate(${960}px, ${540}px) rotateX(${cam.tilt}deg) ` +
    `scale(${cam.scale}) translate(${-cam.x}px, ${-cam.y}px)`;
  stageEl.style.perspective = cam.tilt === 0 ? 'none' : '1600px';
}

export function lerpCamera(a: CameraState, b: CameraState, t: number): CameraState {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    scale: a.scale + (b.scale - a.scale) * t,
    tilt: a.tilt + (b.tilt - a.tilt) * t,
  };
}
