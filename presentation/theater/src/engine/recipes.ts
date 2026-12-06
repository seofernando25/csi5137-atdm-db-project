// Enter/exit recipes per craft. A scene never writes an entrance by hand
// unless it is a declared flourish; this table is the default motion language.

import type { Craft, Dir, Node } from './state';

export type MotionMode = 'make' | 'unmake' | 'carry' | 'slide' | 'unfold';

export interface MotionSpec {
  mode: MotionMode;
  duration: number;
  ease: string;
  dir?: Dir;
}

const OFFSET = 520;

export function dirOffset(dir: Dir | undefined): { x: number; y: number } {
  switch (dir) {
    case 'left':
      return { x: -OFFSET, y: 0 };
    case 'right':
      return { x: OFFSET, y: 0 };
    case 'top':
      return { x: 0, y: -OFFSET };
    case 'bottom':
      return { x: 0, y: OFFSET };
    default:
      return { x: OFFSET, y: 0 };
  }
}

function craftOf(n: Node): Craft {
  if (n.born?.by) return n.born.by;
  switch (n.kind) {
    case 'sheet':
      return 'sheet';
    case 'number':
      return 'setter';
    case 'stroke':
    case 'icon':
      return 'pen';
    case 'serif':
    case 'sans':
    case 'ghost':
      return 'pen';
    default:
      return 'printer';
  }
}

export function enterSpec(n: Node): MotionSpec {
  const craft = craftOf(n);
  const from = n.born?.from;
  switch (craft) {
    case 'sheet':
      return from === 'crease'
        ? { mode: 'unfold', duration: 0.7, ease: 'power3.out' }
        : { mode: 'slide', duration: 1.4, ease: 'power2.out', dir: from ?? 'right' };
    case 'setter':
      return { mode: 'make', duration: 0.5, ease: 'power3.out' };
    case 'pen':
      return { mode: 'make', duration: 0.6, ease: 'power1.inOut' };
    case 'typist':
      return { mode: 'make', duration: 1.2, ease: 'none' };
    case 'printer':
    default:
      return { mode: 'make', duration: 0.9, ease: 'power2.out' };
  }
}

export function exitSpec(n: Node): MotionSpec {
  const d = n.dies;
  const base = enterSpec(n);
  if (d?.by === 'carry') {
    return { mode: 'carry', duration: base.duration * 0.7, ease: 'power2.in', dir: d.to ?? 'right' };
  }
  return { mode: 'unmake', duration: base.duration * 0.7, ease: 'power2.in' };
}

/** The node at progress 0 of an entrance, given its target state. */
export function enterStart(n: Node): Node {
  const spec = enterSpec(n);
  if (spec.mode === 'slide') {
    // A sheet starts fully off-frame: a stage-wide throw, not the default offset.
    const o = dirOffset(spec.dir);
    o.x = Math.sign(o.x) * 2000;
    o.y = Math.sign(o.y) * 1200;
    return { ...n, x: n.x + o.x, y: n.y + o.y };
  }
  return { ...n, reveal: 0 };
}

/** The node at progress 1 of an exit, given its last state. */
export function exitEnd(n: Node): Node {
  const spec = exitSpec(n);
  if (spec.mode === 'carry') {
    const o = dirOffset(spec.dir);
    return { ...n, x: n.x + o.x, y: n.y + o.y };
  }
  return { ...n, reveal: 0 };
}
