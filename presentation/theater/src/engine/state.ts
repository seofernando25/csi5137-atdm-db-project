// The state spine types. A beat is a pure StageState; the stage is render(state).

export type Craft = 'printer' | 'typist' | 'pen' | 'setter' | 'sheet';
export type Kind =
  | 'mono'
  | 'serif'
  | 'sans'
  | 'number'
  | 'stroke'
  | 'icon'
  | 'sheet'
  | 'dots'
  | 'ghost';
export type Role = 'ink' | 'graphite' | 'comparator' | 'disagree';
export type Dir = 'left' | 'right' | 'top' | 'bottom' | 'crease';

/** A verbatim string reference into src/data/evidence.ts. */
export interface EvRef {
  ev: string;
}
/** A prose reference: the literal must appear in the screenplay. */
export interface ProseRef {
  prose: string;
}

export interface Birth {
  by: Craft;
  from?: Dir;
  becomesFrom?: string;
}
export interface Death {
  by: 'unmake' | 'carry';
  to?: Dir;
  becomes?: string;
}

export interface Node {
  kind: Kind;
  text?: EvRef | ProseRef;
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  tilt?: number;
  /** 0..1: how much of the element has been made (clip, dash, glyph count). */
  reveal: number;
  /** 0..1: red-bleed progress for the disagreement colour event. */
  bleed?: number;
  /** 0..1: 1 normal, 0.2 drained. */
  ink: number;
  role: Role;
  layer?: number;
  /** Font size in world px for text kinds; stroke width for stroke kinds. */
  size?: number;
  /** Local-coordinate SVG path for stroke/icon kinds. */
  path?: string;
  /** Box for sheet kinds; also the clip box for morphs. */
  width?: number;
  height?: number;
  /** Dot count for the dots kind. */
  dots?: number;
  born?: Birth;
  dies?: Death;
}

export interface CameraState {
  x: number;
  y: number;
  scale: number;
  tilt: number;
}

export interface StageState {
  camera: CameraState;
  nodes: Record<string, Node>;
}

export function camera(x: number, y: number, scale = 1, tilt = 0): CameraState {
  return { x, y, scale, tilt };
}

export function node(
  n: Pick<Node, 'kind' | 'x' | 'y'> & Partial<Omit<Node, 'kind' | 'x' | 'y'>>,
): Node {
  return { reveal: 1, ink: 1, role: 'ink', ...n };
}

export function ev(name: string): EvRef {
  return { ev: name };
}

export function prose(text: string): ProseRef {
  return { prose: text };
}

export function isEv(t: Node['text']): t is EvRef {
  return !!t && 'ev' in t;
}

export function isProse(t: Node['text']): t is ProseRef {
  return !!t && 'prose' in t;
}

export function emptyState(cam: CameraState): StageState {
  return { camera: { ...cam }, nodes: {} };
}

export function cloneState(s: StageState): StageState {
  return structuredClone(s);
}

// ---- Scene contract (engine skill §5) -------------------------------------

export interface BeatContext {
  scene: string;
  beat: string;
  region: { x: number; y: number; w: number; h: number };
}

export interface Cue {
  /** Ids in entrance order; ids not listed keep their declaration order. */
  order?: string[];
  /** Seconds between consecutive entrances. */
  stagger?: number;
}

export type DragIsland =
  | { handle: string; between: [label: string, label: string] }
  | { handle: string; closest: string[] };

/** The slice of a GSAP timeline a scene's flourish needs to be insertable. */
export interface TimelineLike {
  duration(): number;
}

export interface Beat {
  label: string;
  state: (prev: StageState, ctx: BeatContext) => StageState;
  cues?: Cue[];
  /** Ids allowed to change their text this beat via the glyph-morph recipe. */
  morph?: string[];
  flourish?: (from: StageState, to: StageState, ctx: BeatContext) => TimelineLike | undefined;
  drag?: DragIsland;
  prose?: string;
  /** Relative share of the scene's film duration; defaults to 1. */
  weight?: number;
}

export interface Scene {
  id: string;
  speaker: 'A' | 'B' | 'C';
  filmDuration: number;
  beats: Beat[];
}
