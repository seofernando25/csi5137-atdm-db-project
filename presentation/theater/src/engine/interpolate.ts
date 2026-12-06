// interpolate(a, b, t): blend two scripted states. Used by drag islands and by
// the pop detector when it needs a mid-state. Text never interpolates.

import { lerpCamera } from './camera';
import type { Node, StageState } from './state';

function lerp(a: number | undefined, b: number | undefined, t: number, fallback = 0): number {
  const av = a ?? fallback;
  const bv = b ?? fallback;
  return av + (bv - av) * t;
}

export function lerpNode(a: Node, b: Node, t: number): Node {
  const n: Node = {
    ...a,
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    scale: lerp(a.scale, b.scale, t, 1),
    rot: lerp(a.rot, b.rot, t),
    tilt: lerp(a.tilt, b.tilt, t),
    reveal: lerp(a.reveal, b.reveal, t),
    ink: lerp(a.ink, b.ink, t, 1),
    role: t < 0.5 ? a.role : b.role,
    bleed: t < 0.5 ? a.bleed : b.bleed,
  };
  if (t >= 0.5 && b.text) n.text = b.text;
  return n;
}

export function interpolate(a: StageState, b: StageState, t: number): StageState {
  const nodes: Record<string, Node> = {};
  const ids = new Set([...Object.keys(a.nodes), ...Object.keys(b.nodes)]);
  for (const id of ids) {
    const an = a.nodes[id];
    const bn = b.nodes[id];
    if (an && bn) nodes[id] = lerpNode(an, bn, t);
    else if (an) nodes[id] = { ...an, reveal: an.reveal * (1 - t) };
    else if (bn) nodes[id] = { ...bn, reveal: bn.reveal * t };
  }
  return { camera: lerpCamera(a.camera, b.camera, t), nodes };
}
