// The one sheet of paper: three folios, one per speaker, each scene a 1920x1080
// region going down its folio. Scenes ask for their region; never hard-code.

import type { CameraState } from './state';

export const REGION_W = 1920;
export const REGION_H = 1080;
export const REGION_PITCH = 1300;

export const FOLIO = { A: 0, B: 2400, C: 4800, D: 7200 } as const;

export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

const REGIONS: Record<string, Region> = {};

function register(prefix: string, folioX: number, first: number, last: number, row0 = 0): void {
  for (let n = first; n <= last; n++) {
    const row = n - first + row0;
    REGIONS[`${prefix}${String(n).padStart(2, '0')}`] = {
      x: folioX,
      y: row * REGION_PITCH,
      w: REGION_W,
      h: REGION_H,
    };
  }
}

register('S', FOLIO.A, 1, 8);
register('S', FOLIO.B, 9, 17);
register('S', FOLIO.C, 18, 26);
// The Q&A board sits below folio C, after S26.
REGIONS.QA = { x: FOLIO.C, y: 9 * REGION_PITCH, w: REGION_W, h: REGION_H };
// M0's throwaway demo gets its own region off to the side; it is deleted in M1.
// BAD (the M0 detector-proving fixture) shares it; only one is ever loaded.
REGIONS.DEMO = { x: FOLIO.D, y: 0, w: REGION_W, h: REGION_H };
REGIONS.BAD = { x: FOLIO.D, y: 0, w: REGION_W, h: REGION_H };

export function region(id: string): Region {
  const r = REGIONS[id];
  if (!r) throw new Error(`No stage region for scene id "${id}"`);
  return r;
}

/** World position of an offset inside a scene's region. */
export function place(id: string, dx: number, dy: number): { x: number; y: number } {
  const r = region(id);
  return { x: r.x + dx, y: r.y + dy };
}

/** Camera framed on a scene's region, optionally pushed in around a focal point. */
export function regionCamera(id: string, scale = 1): CameraState {
  const r = region(id);
  return { x: r.x + REGION_W / 2, y: r.y + REGION_H / 2, scale, tilt: 0 };
}

/** Camera framed on a world point. */
export function pointCamera(x: number, y: number, scale = 1, tilt = 0): CameraState {
  return { x, y, scale, tilt };
}

export const ALL_REGION_IDS = Object.keys(REGIONS);
