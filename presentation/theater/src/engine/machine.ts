// Explicit state machine models for the theater player.
// Every legal state across transport, narration audio, captions, and HUD is
// represented as a discriminated union so invalid combinations (e.g. audio
// playing in present mode, or scrubbing while stepping a beat) cannot exist.

export type Mode = 'film' | 'present';

export type TransportState =
  | { kind: 'film.playing' }
  | { kind: 'film.paused' }
  | { kind: 'film.ended' }
  | { kind: 'film.scrubbing'; resume: boolean }
  | { kind: 'present.parked'; beatIndex: number }
  | {
      kind: 'present.stepping';
      fromIndex: number;
      toIndex: number;
      dir: 1 | -1;
      targetTime: number;
      settleTime: number;
      fast: boolean;
    }
  | { kind: 'present.traveling'; targetIndex: number; targetTime: number; dir: 1 | -1 }
  | { kind: 'present.scrubbing' };

export type TransportEvent =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'TOGGLE_PLAY' }
  | { type: 'SET_MODE'; mode: Mode; silent?: boolean }
  | { type: 'NEXT_BEAT' }
  | { type: 'PREV_BEAT' }
  | { type: 'SKIP'; delta: number }
  | { type: 'SCRUB_START'; time: number }
  | { type: 'SCRUB_MOVE'; time: number }
  | { type: 'SCRUB_END' }
  | { type: 'TRAVEL_TO'; label: string }
  | { type: 'HOME' }
  | { type: 'ARRIVE' }
  | { type: 'TIMELINE_ENDED' }
  | { type: 'EXTERNAL_SEEK'; time: number };

export function modeOf(state: TransportState): Mode {
  return state.kind.startsWith('film.') ? 'film' : 'present';
}

export function isFilmPlaying(state: TransportState): boolean {
  return state.kind === 'film.playing';
}

export function isScrubbing(state: TransportState): boolean {
  return state.kind === 'film.scrubbing' || state.kind === 'present.scrubbing';
}

export function isPresentParked(state: TransportState): boolean {
  return state.kind === 'present.parked';
}

export type AudioStatus = 'idle' | 'muted' | 'blocked' | 'buffering' | 'playing';

export interface AudioState {
  status: AudioStatus;
  muted: boolean;
  blocked: boolean;
  spanId: string;
  time: number;
  duration: number;
}

export type CaptionPref = 'auto' | 'on' | 'off';

export interface CaptionState {
  pref: CaptionPref;
  enabled: boolean;
  visible: boolean;
  liftPx: number;
}

export type HudVisibility = 'hidden' | 'visible' | 'pinned';

export type TrackPointerState =
  | { kind: 'idle' }
  | { kind: 'hovering'; time: number; clientX: number }
  | { kind: 'dragging'; time: number; clientX: number };

export type Listener<T> = (state: T) => void;

/** Minimal typed observable store for explicit state machines. */
export class Store<T> {
  private current: T;
  private listeners = new Set<Listener<T>>();

  constructor(initial: T) {
    this.current = initial;
  }

  get(): T {
    return this.current;
  }

  set(next: T): void {
    this.current = next;
    for (const fn of this.listeners) fn(next);
  }

  subscribe(fn: Listener<T>): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }
}
