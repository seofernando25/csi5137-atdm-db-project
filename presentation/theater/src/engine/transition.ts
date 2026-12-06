// buildTransition(a, b, cues): a GSAP timeline derived from diff(a, b) plus the
// craft recipes. It starts exactly on render(a) and ends exactly on render(b).

import gsap from 'gsap';
import { applyCamera, lerpCamera } from './camera';
import { diff } from './diff';
import { enterSpec, enterStart, exitEnd, exitSpec } from './recipes';
import { render, renderNode } from './render';
import type { BeatContext, Cue, Node, StageState, TimelineLike } from './state';
import { cloneState } from './state';

export interface TransitionOptions {
  cues?: Cue[];
  flourish?: (from: StageState, to: StageState, ctx: BeatContext) => TimelineLike | undefined;
  ctx?: BeatContext;
}

export interface BuiltTransition {
  tl: gsap.core.Timeline;
  duration: number;
}

function lerp(a: number | undefined, b: number | undefined, p: number, fallback = 0): number {
  const av = a ?? fallback;
  const bv = b ?? fallback;
  return av + (bv - av) * p;
}

function mixNode(a: Node, b: Node, p: number): Node {
  const out: Node = { ...b };
  const swap = JSON.stringify(a.text) !== JSON.stringify(b.text) && a.text && b.text;
  out.x = lerp(a.x, b.x, p);
  out.y = lerp(a.y, b.y, p);
  out.scale = lerp(a.scale, b.scale, p, 1);
  out.rot = lerp(a.rot, b.rot, p);
  out.tilt = lerp(a.tilt, b.tilt, p);
  out.reveal = lerp(a.reveal, b.reveal, p);
  out.ink = lerp(a.ink, b.ink, p, 1);
  out.text = swap ? (p < 0.5 ? a.text : b.text) : p < 1 ? (a.text ?? b.text) : b.text;
  // Glyph morph: the old text dims away, the new one settles in (text swaps at the dip).
  // Re-anchor with the text so the glyph centre holds still across the swap.
  if (swap) out.x = p < 0.5 ? a.x : b.x;
  if (swap) out.ink = lerp(a.ink, b.ink, p, 1) * (0.08 + 0.92 * Math.abs(2 * p - 1));
  if (a.role !== b.role) {
    if (b.role === 'disagree' && a.role !== 'comparator') {
      out.role = p >= 1 ? 'disagree' : a.role;
      out.bleed = p >= 1 ? 0 : Math.max(0, Math.min(1, (p - 0.3) / 0.6));
    } else {
      out.role = p < 0.5 ? a.role : b.role;
    }
  } else {
    out.role = b.role;
    out.bleed = lerp(a.bleed, b.bleed, p);
  }
  return out;
}

function cameraDuration(a: StageState, b: StageState): number {
  const dx = b.camera.x - a.camera.x;
  const dy = b.camera.y - a.camera.y;
  const dist = Math.hypot(dx, dy) / Math.max(a.camera.scale, 0.2);
  const scaleDelta = Math.abs(Math.log(b.camera.scale / a.camera.scale)) * 900;
  const tiltDelta = Math.abs(b.camera.tilt - a.camera.tilt) * 12;
  return Math.max(1.2, Math.min(3.5, 0.8 + dist / 900 + scaleDelta / 900 + tiltDelta));
}

interface Entry {
  id: string;
  start: number;
  duration: number;
  ease: string;
  from: Node;
  to: Node;
}

export function buildTransition(
  from: StageState,
  to: StageState,
  opts: TransitionOptions = {},
): BuiltTransition {
  // NOTE: the child timeline must NOT be paused: the master timeline owns it
  // once added with tl.add(). A paused child ignores the parent's playhead,
  // which makes every seek a no-op (found 2026-12-06: seek(10) stayed at 0).
  const d = diff(from, to);
  const tl = gsap.timeline();
  const live = cloneState(from);

  const exits = d.dies.map((x, i) => {
    const spec = exitSpec(x.node);
    return {
      id: x.id,
      start: i * 0.08,
      duration: spec.duration,
      ease: spec.ease,
      from: x.node,
      to: exitEnd(x.node),
    } satisfies Entry;
  });

  const order = opts.cues?.flatMap((c) => c.order ?? []) ?? [];
  const stagger = opts.cues?.find((c) => c.stagger != null)?.stagger ?? 0.1;
  const exitEndTime = exits.reduce((m, e) => Math.max(m, e.start + e.duration), 0);
  const birthBase = exits.length ? exitEndTime * 0.65 : 0;

  const sortedBorn = [...d.born].sort((x, y) => {
    const ix = order.indexOf(x.id);
    const iy = order.indexOf(y.id);
    return (ix < 0 ? 1000 : ix) - (iy < 0 ? 1000 : iy);
  });

  const exitsById = new Map(exits.map((e) => [e.id, e]));

  const births = sortedBorn.map((x, i) => {
    const spec = enterSpec(x.node);
    const pairFrom = x.node.born?.becomesFrom;
    const pairedExit = pairFrom ? exitsById.get(pairFrom) : undefined;
    const start = pairedExit
      ? pairedExit.start + pairedExit.duration * 0.5
      : birthBase + i * stagger;
    return {
      id: x.id,
      start,
      duration: spec.duration,
      ease: spec.ease,
      from: enterStart(x.node),
      to: x.node,
    } satisfies Entry;
  });

  // Ensure every born id exists in the live state from the first frame, at the
  // start of its recipe, so no DOM node is ever inserted or removed.
  for (const b of births) live.nodes[b.id] = { ...b.from };

  const persistStart = births.length ? birthBase : exits.length ? exitEndTime * 0.4 : 0;
  // A persisting node whose world shift equals the camera shift is being carried:
  // it rides the camera's own timing so it holds still on screen.
  const camDx = to.camera.x - from.camera.x;
  const camDy = to.camera.y - from.camera.y;
  const camMoves = Math.hypot(camDx, camDy) > 1 || Math.abs(to.camera.scale - from.camera.scale) > 0.001;
  const persists = d.persist.map((x) => {
    const carried =
      camMoves &&
      Math.abs(x.to.x - x.from.x - camDx) < 1 &&
      Math.abs(x.to.y - x.from.y - camDy) < 1 &&
      x.to.scale === x.from.scale;
    return {
      id: x.id,
      start: carried ? (exits.length ? Math.min(exitEndTime * 0.4, 0.6) : 0) : persistStart,
      duration: carried ? cameraDuration(from, to) : 0.6,
      ease: 'power2.inOut',
      from: x.from,
      to: x.to,
    };
  });

  const addEntry = (e: Entry): void => {
    const proxy = { p: 0 };
    tl.to(
      proxy,
      {
        p: 1,
        duration: e.duration,
        ease: e.ease,
        onUpdate: () => {
          const n = mixNode(e.from, e.to, proxy.p);
          live.nodes[e.id] = n;
          renderNode(e.id, n);
        },
        onComplete: () => {
          live.nodes[e.id] = e.to;
          renderNode(e.id, e.to);
        },
      },
      e.start,
    );
  };

  for (const e of exits) addEntry(e);
  for (const e of births) addEntry(e);
  for (const e of persists) addEntry(e);

  // Camera move: starts at 40% of the exits, or immediately.
  const camDur = cameraDuration(from, to);
  const camStart = exits.length ? Math.min(exitEndTime * 0.4, 0.6) : 0;
  if (camDur > 0.01) {
    const proxy = { p: 0 };
    tl.to(
      proxy,
      {
        p: 1,
        duration: camDur,
        ease: 'power2.inOut',
        onUpdate: () => {
          const c = lerpCamera(from.camera, to.camera, proxy.p);
          live.camera = c;
          applyCamera(c);
        },
        onComplete: () => applyCamera(to.camera),
      },
      camStart,
    );
  }

  let duration = Math.max(tl.duration(), ...births.map((b) => b.start + b.duration));
  duration = Math.max(duration, ...persists.map((p) => p.start + p.duration));

  if (opts.flourish && opts.ctx) {
    const flourish = opts.flourish(from, to, opts.ctx);
    if (flourish) {
      const fl = flourish as gsap.core.Timeline;
      tl.add(fl, 0);
      duration = Math.max(duration, fl.duration());
    }
  }

  tl.call(() => render(to), undefined, duration);
  return { tl, duration };
}

/** Render a state with every born node at the start of its entrance recipe (blank paper
 * for the opening beat), so the first frame shows nothing yet made. */
export function renderStart(to: StageState): void {
  const live = cloneState(to);
  for (const [id, n] of Object.entries(to.nodes)) {
    if (n.born) live.nodes[id] = { ...enterStart(n) };
  }
  render(live, to);
}
