// One master timeline: every scene in order, beat labels, speech-choreographed
// holds, continuous audio spans, and the explicit TransportState controller.

import gsap from 'gsap';
import narrationData from '../data/narration.json';
import {
  isFilmPlaying,
  isScrubbing,
  modeOf,
  Store,
  type Listener,
  type Mode,
  type TransportEvent,
  type TransportState,
} from './machine';
import { render } from './render';
import { emptyState, type Scene, type StageState } from './state';
import { buildTransition, renderStart } from './transition';
import { region } from './world';

export type { Mode, TransportEvent, TransportState };

export interface NarrationWord {
  w: string;
  t: number;
  e: number;
}

export interface NarrationClip {
  audio: string;
  duration: number;
  words: NarrationWord[];
}

export interface AudioSpan {
  id: string;
  audio: string;
  start: number;
  end: number;
  duration: number;
  words: NarrationWord[];
}

interface NarrationFile {
  beats: Record<string, NarrationClip>;
}

const NARRATION = narrationData as NarrationFile;

export interface BuiltBeat {
  label: string;
  scene: string;
  speaker: string;
  index: number;
  state: StageState;
  begin: number;
  end: number;
  holdEnd: number;
}

export interface Show {
  scenes: Scene[];
  beats: BuiltBeat[];
  audioSpans: AudioSpan[];
  tl: gsap.core.Timeline;
  filmDuration: number;
  totalDuration: number;
  labels: Record<string, number>;
}

// Declarative speech-to-visual choreography for narrated scenes.
interface ClipPlacement {
  clip: string;
  beat: string;
  delay?: number;
  after?: string;
  gap?: number;
}

interface CueSplit {
  clip: string;
  phrase: string;
  lead?: number;
  fallback: number;
}

interface SceneChoreo {
  clips: ClipPlacement[];
  splits?: Record<string, CueSplit>;
  silentDuration?: Record<string, number>;
  tail?: Record<string, number>;
}

const CHOREO: Record<string, SceneChoreo> = {
  S01: {
    clips: [{ clip: 'S01', beat: 'S01', delay: 0.3 }],
    tail: { S01: 0.8 },
  },
  S02: {
    clips: [
      { clip: 'S02', beat: 'S02' },
      { clip: 'S02.c1', beat: 'S02.c1' },
    ],
    splits: {
      'S02.c2': { clip: 'S02.c1', phrase: "It's like grading", lead: 0.65, fallback: 7.6 },
    },
    tail: { S02: 0.5, 'S02.c2': 0.6 },
  },
  S03: {
    clips: [
      { clip: 'S03', beat: 'S03' },
      { clip: 'S03.c1', beat: 'S03.c2' },
      { clip: 'S03.c3', beat: 'S03.c4', delay: 0.9 },
    ],
    splits: {
      'S03.c1': { clip: 'S03', phrase: 'notice question', lead: 0.75, fallback: 4.6 },
    },
    silentDuration: { 'S03.c3': 5.5 },
    tail: { 'S03.c1': 0.5, 'S03.c2': 0.6, 'S03.c4': 0.6 },
  },
  S04: {
    clips: [
      { clip: 'S04', beat: 'S04' },
      { clip: 'S04.c1', beat: 'S04.c5' },
    ],
    splits: {
      'S04.c1': { clip: 'S04', phrase: 'How you write', lead: 0.15, fallback: 9.6 },
      'S04.c2': { clip: 'S04', phrase: 'How the tables', lead: 0.15, fallback: 11.65 },
      'S04.c3': { clip: 'S04', phrase: 'Extra stuff', lead: 0.15, fallback: 13.9 },
      'S04.c4': { clip: 'S04', phrase: 'And when things', lead: 0.15, fallback: 17.55 },
    },
    tail: { 'S04.c4': 0.55, 'S04.c5': 0.6 },
  },
  S05: {
    clips: [
      { clip: 'S05', beat: 'S05' },
      { clip: 'S05.c1', beat: 'S05.c2' },
    ],
    splits: {
      'S05.c1': { clip: 'S05', phrase: 'puts 86,400', lead: 0.45, fallback: 13.7 },
    },
    tail: { 'S05.c1': 0.55, 'S05.c2': 0.6 },
  },
  S06: {
    clips: [{ clip: 'S06', beat: 'S06' }],
    tail: { S06: 0.8 },
  },
  S07: {
    clips: [
      { clip: 'S07', beat: 'S07' },
      { clip: 'S07.c1', beat: 'S07.c2' },
      { clip: 'S07.c2', beat: 'S07.c3' },
      { clip: 'S07.c3', beat: 'S07.c3', after: 'S07.c2', gap: 0.35 },
    ],
    splits: {
      'S07.c1': { clip: 'S07', phrase: 'One table', lead: 0.15, fallback: 4.45 },
    },
    tail: { 'S07.c1': 0.55, 'S07.c2': 0.55, 'S07.c3': 0.65 },
  },
  S08: {
    clips: [{ clip: 'S08', beat: 'S08' }],
    tail: { S08: 0.65 },
  },
  S09: {
    clips: [{ clip: 'S09', beat: 'S09' }],
    tail: { S09: 0.7 },
  },
  S10: {
    clips: [
      { clip: 'S10', beat: 'S10' },
      { clip: 'S10.c1', beat: 'S10.c3' },
    ],
    splits: {
      'S10.c1': { clip: 'S10', phrase: 'The error says', lead: 0.1, fallback: 7.1 },
      'S10.c2': { clip: 'S10', phrase: 'Then we ask', lead: 0.1, fallback: 11.85 },
    },
    tail: { 'S10.c2': 0.5, 'S10.c3': 1.0 },
  },
};

function normWord(w: string): string {
  return w.toLowerCase().replace(/[^a-z0-9']/g, '');
}

function cueTime(clip: NarrationClip | undefined, split: CueSplit): number {
  if (!clip || !clip.words.length) return split.fallback;
  const needle = split.phrase.split(/\s+/).map(normWord).filter(Boolean);
  if (!needle.length) return split.fallback;
  for (let i = 0; i <= clip.words.length - needle.length; i++) {
    let ok = true;
    for (let j = 0; j < needle.length; j++) {
      if (normWord(clip.words[i + j]!.w) !== needle[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return Math.max(0, clip.words[i]!.t - (split.lead ?? 0.15));
  }
  return split.fallback;
}

function planScene(
  scene: Scene,
  motions: number[],
): {
  durations: number[];
  clips: Array<{ id: string; clip: NarrationClip; offsetInScene: number }>;
} {
  const choreo = CHOREO[scene.id];
  const hasChoreoClips =
    choreo !== undefined && choreo.clips.every((c) => NARRATION.beats[c.clip] !== undefined);

  if (!hasChoreoClips) {
    const weights = scene.beats.map((b) => b.weight ?? 1);
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const durations: number[] = [];
    const clips: Array<{ id: string; clip: NarrationClip; offsetInScene: number }> = [];
    let acc = 0;
    scene.beats.forEach((beat, i) => {
      const share = (scene.filmDuration * (beat.weight ?? 1)) / weightSum;
      const nar = NARRATION.beats[beat.label];
      const audio = nar ? nar.duration + 0.55 : 0;
      const dur = Math.max(share, audio, motions[i]!);
      if (nar) clips.push({ id: beat.label, clip: nar, offsetInScene: acc });
      durations.push(dur);
      acc += dur;
    });
    return { durations, clips };
  }

  const beatLabels = scene.beats.map((b) => b.label);
  const clipStartById = new Map<string, number>();
  const clipEndById = new Map<string, number>();
  const beatDur = new Array<number>(scene.beats.length).fill(0);
  const placedClips: Array<{ id: string; clip: NarrationClip; offsetInScene: number }> = [];

  const clipsForBeat = new Map<string, ClipPlacement[]>();
  for (const p of choreo.clips) {
    const arr = clipsForBeat.get(p.beat) ?? [];
    arr.push(p);
    clipsForBeat.set(p.beat, arr);
  }

  let cursor = 0;
  for (let i = 0; i < scene.beats.length; i++) {
    const label = beatLabels[i]!;
    const motion = motions[i]!;

    const anchored = clipsForBeat.get(label) ?? [];
    let lastAnchoredEnd = cursor;
    for (const p of anchored) {
      const clip = NARRATION.beats[p.clip]!;
      const start = p.after
        ? (clipEndById.get(p.after) ?? lastAnchoredEnd) + (p.gap ?? 0.35)
        : cursor + (p.delay ?? 0);
      const end = start + clip.duration;
      clipStartById.set(p.clip, start);
      clipEndById.set(p.clip, end);
      placedClips.push({ id: p.clip, clip, offsetInScene: start });
      lastAnchoredEnd = Math.max(lastAnchoredEnd, end);
    }

    const nextLabel = beatLabels[i + 1];
    const nextSplit = nextLabel ? choreo.splits?.[nextLabel] : undefined;
    if (nextSplit && clipStartById.has(nextSplit.clip)) {
      const splitClip = NARRATION.beats[nextSplit.clip]!;
      const desiredNextStart = clipStartById.get(nextSplit.clip)! + cueTime(splitClip, nextSplit);
      const dur = Math.max(motion, desiredNextStart - cursor);
      beatDur[i] = dur;
      cursor += dur;
      continue;
    }

    const ownSplit = choreo.splits?.[label];
    const tail = choreo.tail?.[label] ?? 0.55;
    if (ownSplit && clipEndById.has(ownSplit.clip)) {
      const targetEnd = clipEndById.get(ownSplit.clip)! + tail;
      const dur = Math.max(motion, targetEnd - cursor);
      beatDur[i] = dur;
      cursor += dur;
      continue;
    }

    if (anchored.length > 0) {
      const targetEnd = lastAnchoredEnd + tail;
      const dur = Math.max(motion, targetEnd - cursor);
      beatDur[i] = dur;
      cursor += dur;
      continue;
    }

    const silent = choreo.silentDuration?.[label] ?? Math.max(motion + 0.5, 2.0);
    const dur = Math.max(motion, silent);
    beatDur[i] = dur;
    cursor += dur;
  }

  return { durations: beatDur, clips: placedClips };
}

export function buildShow(scenes: Scene[]): Show {
  const beats: BuiltBeat[] = [];
  const states: StageState[] = [];
  let prev: StageState | null = null;

  for (const scene of scenes) {
    for (const beat of scene.beats) {
      const ctx = {
        scene: scene.id,
        beat: beat.label,
        region: region(scene.id),
      };
      const state = beat.state(prev ?? emptyState({ x: 0, y: 0, scale: 1, tilt: 0 }), ctx);
      states.push(state);
      beats.push({
        label: beat.label,
        scene: scene.id,
        speaker: scene.speaker,
        index: beats.length,
        state,
        begin: 0,
        end: 0,
        holdEnd: 0,
      });
      prev = state;
    }
  }

  const tl = gsap.timeline({ paused: true });
  const labels: Record<string, number> = {};
  const audioSpans: AudioSpan[] = [];
  let t = 0;
  let beatIndex = 0;

  for (const scene of scenes) {
    const sceneStart = t;
    const transitions = scene.beats.map((beat, offset) => {
      const idx = beatIndex + offset;
      const to = states[idx]!;
      const from = idx === 0 ? emptyState({ ...to.camera }) : states[idx - 1]!;
      const ctx = { scene: scene.id, beat: beat.label, region: region(scene.id) };
      return buildTransition(from, to, {
        cues: beat.cues,
        flourish: beat.flourish,
        ctx,
      });
    });

    const plan = planScene(
      scene,
      transitions.map((tr) => tr.duration),
    );

    for (const c of plan.clips) {
      const start = sceneStart + c.offsetInScene;
      audioSpans.push({
        id: c.id,
        audio: c.clip.audio,
        start,
        end: start + c.clip.duration,
        duration: c.clip.duration,
        words: c.clip.words,
      });
    }

    for (let offset = 0; offset < scene.beats.length; offset++) {
      const beat = scene.beats[offset]!;
      const built = beats[beatIndex]!;
      const tr = transitions[offset]!;
      built.begin = t;
      tl.addLabel(`${beat.label}.begin`, t);
      tl.add(tr.tl, t);
      built.end = t + tr.duration;
      labels[`${beat.label}.begin`] = t;
      labels[`${beat.label}.end`] = built.end;
      labels[beat.label] = built.end;
      tl.addLabel(`${beat.label}.end`, built.end);
      tl.addLabel(beat.label, built.end);

      const target = plan.durations[offset]!;
      const hold = target - tr.duration;
      if (hold < -0.001) {
        throw new Error(
          `timeline: ${beat.label} motion is ${tr.duration.toFixed(2)}s ` +
            `but its planned span in ${scene.id} is ${target.toFixed(2)}s`,
        );
      }
      t = built.end + Math.max(0, hold);
      built.holdEnd = t;
      beatIndex++;
    }
  }

  audioSpans.sort((a, b) => a.start - b.start);

  if (t > tl.duration()) {
    tl.to({}, { duration: t - tl.duration() }, tl.duration());
  }

  const filmDuration = scenes
    .filter((s) => s.id !== 'QA')
    .reduce((sum, s) => sum + s.filmDuration, 0);

  return { scenes, beats, audioSpans, tl, filmDuration, totalDuration: t, labels };
}

export class Controller {
  readonly show: Show;
  private readonly store = new Store<TransportState>({ kind: 'film.paused' });
  private lastBeat = -1;

  onBeat?: (beat: BuiltBeat) => void;
  onModeChange?: (mode: Mode, silent: boolean) => void;
  onSeek?: (t: number) => void;

  constructor(show: Show) {
    this.show = show;
    show.tl.eventCallback('onUpdate', () => this.onTick());
    show.tl.eventCallback('onComplete', () => this.dispatch({ type: 'TIMELINE_ENDED' }));
  }

  get tl(): gsap.core.Timeline {
    return this.show.tl;
  }

  get state(): TransportState {
    return this.store.get();
  }

  get mode(): Mode {
    return modeOf(this.store.get());
  }

  /** Narration audio is ONLY eligible in `film.playing` — never in present mode or while scrubbing. */
  get isPlayingAudio(): boolean {
    return isFilmPlaying(this.store.get());
  }

  subscribe(fn: Listener<TransportState>): () => void {
    return this.store.subscribe(fn);
  }

  /** Settled beat index (used for present-mode stepping and deterministic test hooks). */
  currentBeat(): number {
    const t = this.tl.time();
    let idx = 0;
    for (let i = 0; i < this.show.beats.length; i++) {
      if (this.show.beats[i]!.end <= t + 0.02) idx = i;
    }
    return idx;
  }

  /** Active beat spanning timestamp `t` (`begin <= t < holdEnd`). */
  beatAt(t: number): BuiltBeat | undefined {
    const beats = this.show.beats;
    if (!beats.length) return undefined;
    for (const beat of beats) {
      if (t >= beat.begin && t < beat.holdEnd) return beat;
    }
    return t >= this.show.totalDuration - 0.001 ? beats[beats.length - 1] : beats[0];
  }

  private transition(next: TransportState, silentMode = false): void {
    const prevMode = modeOf(this.store.get());
    const nextMode = modeOf(next);
    this.store.set(next);
    if (prevMode !== nextMode) {
      this.onModeChange?.(nextMode, silentMode);
    }
  }

  private notifyBeat(): void {
    const idx = this.currentBeat();
    if (idx !== this.lastBeat) {
      this.lastBeat = idx;
      const b = this.show.beats[idx];
      if (b) this.onBeat?.(b);
    }
  }

  private onTick(): void {
    const st = this.store.get();
    const t = this.tl.time();
    if (st.kind === 'present.stepping' || st.kind === 'present.traveling') {
      if (st.dir > 0 && t >= st.targetTime - 0.001) {
        this.dispatch({ type: 'ARRIVE' });
        return;
      }
      if (st.dir < 0 && t <= st.targetTime + 0.001) {
        this.dispatch({ type: 'ARRIVE' });
        return;
      }
    }
    this.notifyBeat();
  }

  /** Render exact stage state at arbitrary timestamp `rawTime` with zero ghost nodes. */
  private renderAt(rawTime: number): number {
    const t = Math.max(0, Math.min(this.show.totalDuration, rawTime));
    this.tl.timeScale(1);
    const beat = this.beatAt(t);
    if (beat) {
      if (t >= beat.end - 0.0005) {
        this.tl.time(t, true);
        render(beat.state);
      } else {
        if (beat.index === 0) renderStart(beat.state);
        else render(this.show.beats[beat.index - 1]!.state);
        this.tl.time(t, false);
      }
    } else {
      this.tl.time(t, false);
    }
    this.notifyBeat();
    this.onSeek?.(t);
    return t;
  }

  /** Boot-time initialization (sets initial state without flashing mode chrome). */
  boot(mode: Mode, label?: string): void {
    const beat = label ? this.show.beats.find((b) => b.label === label) : undefined;
    if (mode === 'present') {
      const target = beat ?? this.show.beats[0]!;
      this.tl.pause();
      this.tl.timeScale(1);
      this.tl.time(target.end, true);
      render(target.state);
      this.store.set({ kind: 'present.parked', beatIndex: target.index });
      this.notifyBeat();
    } else {
      if (beat) this.renderAt(beat.begin);
      this.tl.timeScale(1);
      this.tl.play();
      this.store.set({ kind: 'film.playing' });
      this.notifyBeat();
    }
  }

  /** Single explicit state-machine transition entrypoint. */
  dispatch(event: TransportEvent): void {
    const st = this.store.get();
    const mode = modeOf(st);
    const beats = this.show.beats;

    switch (event.type) {
      case 'PLAY': {
        if (this.tl.time() >= this.show.totalDuration - 0.05) {
          this.renderAt(0);
        }
        this.tl.timeScale(1);
        this.tl.play();
        this.transition({ kind: 'film.playing' });
        return;
      }

      case 'PAUSE': {
        if (mode !== 'film') return;
        this.tl.pause();
        this.transition({ kind: 'film.paused' });
        return;
      }

      case 'TOGGLE_PLAY': {
        if (st.kind === 'film.playing') this.dispatch({ type: 'PAUSE' });
        else this.dispatch({ type: 'PLAY' });
        return;
      }

      case 'SET_MODE': {
        if (event.mode === mode) return;
        const silent = Boolean(event.silent);
        if (event.mode === 'film') {
          if (this.tl.time() >= this.show.totalDuration - 0.05) {
            this.renderAt(0);
          }
          this.tl.timeScale(1);
          this.tl.play();
          this.transition({ kind: 'film.playing' }, silent);
          return;
        }
        // Switching film -> present cleanly settles onto the active beat's end state.
        const beat = this.beatAt(this.tl.time()) ?? beats[0];
        this.tl.pause();
        this.tl.timeScale(1);
        if (beat) {
          this.tl.time(beat.end, true);
          render(beat.state);
          this.transition({ kind: 'present.parked', beatIndex: beat.index }, silent);
        } else {
          this.transition({ kind: 'present.parked', beatIndex: 0 }, silent);
        }
        this.notifyBeat();
        return;
      }

      case 'NEXT_BEAT': {
        if (mode === 'film') {
          const cur = this.beatAt(this.tl.time());
          const next = beats[(cur?.index ?? 0) + 1];
          if (!next) return;
          const wasPlaying = st.kind === 'film.playing';
          this.renderAt(next.begin);
          if (wasPlaying) {
            this.tl.play();
            this.transition({ kind: 'film.playing' });
          } else {
            this.tl.pause();
            this.transition({ kind: 'film.paused' });
          }
          return;
        }
        if (st.kind === 'present.stepping') {
          this.tl.timeScale(3);
          this.transition({ ...st, fast: true });
          return;
        }
        const fromIndex = st.kind === 'present.parked' ? st.beatIndex : this.currentBeat();
        const toIndex = fromIndex + 1;
        const target = beats[toIndex];
        if (!target) return;
        this.tl.timeScale(1);
        this.tl.time(target.begin, false);
        this.tl.play();
        this.transition({
          kind: 'present.stepping',
          fromIndex,
          toIndex,
          dir: 1,
          targetTime: target.end,
          settleTime: target.end,
          fast: false,
        });
        return;
      }

      case 'PREV_BEAT': {
        if (mode === 'film') {
          const cur = this.beatAt(this.tl.time());
          const idx = cur?.index ?? 0;
          const restartCurrent = cur !== undefined && this.tl.time() - cur.begin > 2.0;
          const target = restartCurrent ? cur : beats[Math.max(0, idx - 1)];
          if (!target) return;
          const wasPlaying = st.kind === 'film.playing';
          this.renderAt(target.begin);
          if (wasPlaying) {
            this.tl.play();
            this.transition({ kind: 'film.playing' });
          } else {
            this.tl.pause();
            this.transition({ kind: 'film.paused' });
          }
          return;
        }
        if (st.kind === 'present.stepping') {
          this.tl.timeScale(3);
          this.transition({ ...st, fast: true });
          return;
        }
        const fromIndex = st.kind === 'present.parked' ? st.beatIndex : this.currentBeat();
        const toIndex = fromIndex - 1;
        const cur = beats[fromIndex];
        const prev = beats[toIndex];
        if (!cur || !prev) return;
        // Reverse ONLY the current beat's own transition [cur.end -> cur.begin],
        // skipping the previous beat's silent hold, then settle seamlessly at prev.end.
        this.tl.time(cur.end, true);
        render(cur.state);
        this.tl.timeScale(1.5);
        this.tl.reverse();
        this.transition({
          kind: 'present.stepping',
          fromIndex,
          toIndex,
          dir: -1,
          targetTime: cur.begin,
          settleTime: prev.end,
          fast: false,
        });
        return;
      }

      case 'SKIP': {
        if (mode === 'present') {
          this.dispatch({ type: event.delta >= 0 ? 'NEXT_BEAT' : 'PREV_BEAT' });
          return;
        }
        const wasPlaying = st.kind === 'film.playing';
        const t = this.renderAt(this.tl.time() + event.delta);
        if (t >= this.show.totalDuration - 0.01) {
          this.tl.pause();
          this.transition({ kind: 'film.ended' });
        } else if (wasPlaying) {
          this.tl.play();
          this.transition({ kind: 'film.playing' });
        } else {
          this.tl.pause();
          this.transition({ kind: 'film.paused' });
        }
        return;
      }

      case 'SCRUB_START': {
        this.tl.pause();
        if (mode === 'film') {
          this.transition({ kind: 'film.scrubbing', resume: st.kind === 'film.playing' });
        } else {
          this.transition({ kind: 'present.scrubbing' });
        }
        this.renderAt(event.time);
        return;
      }

      case 'SCRUB_MOVE': {
        if (!isScrubbing(st)) return;
        this.renderAt(event.time);
        return;
      }

      case 'SCRUB_END': {
        if (st.kind === 'film.scrubbing') {
          if (this.tl.time() >= this.show.totalDuration - 0.05) {
            this.transition({ kind: 'film.ended' });
          } else if (st.resume) {
            this.tl.timeScale(1);
            this.tl.play();
            this.transition({ kind: 'film.playing' });
          } else {
            this.transition({ kind: 'film.paused' });
          }
          return;
        }
        if (st.kind === 'present.scrubbing') {
          const beat = this.beatAt(this.tl.time()) ?? beats[0];
          if (beat) {
            this.tl.time(beat.end, true);
            render(beat.state);
            this.transition({ kind: 'present.parked', beatIndex: beat.index });
            this.notifyBeat();
          } else {
            this.transition({ kind: 'present.parked', beatIndex: 0 });
          }
        }
        return;
      }

      case 'TRAVEL_TO': {
        const beat = beats.find((b) => b.label === event.label);
        if (!beat) return;
        if (mode === 'film') {
          const wasPlaying = st.kind === 'film.playing';
          this.renderAt(beat.begin);
          if (wasPlaying) {
            this.tl.play();
            this.transition({ kind: 'film.playing' });
          } else {
            this.tl.pause();
            this.transition({ kind: 'film.paused' });
          }
          return;
        }
        const now = this.tl.time();
        const target = beat.end;
        const dist = Math.abs(target - now);
        if (dist < 0.01) {
          this.tl.pause();
          this.transition({ kind: 'present.parked', beatIndex: beat.index });
          return;
        }
        const dir: 1 | -1 = target > now ? 1 : -1;
        const wall = Math.min(2.2, dist);
        this.tl.timeScale(dist / wall);
        if (dir > 0) this.tl.play();
        else this.tl.reverse();
        this.transition({ kind: 'present.traveling', targetIndex: beat.index, targetTime: target, dir });
        return;
      }

      case 'HOME': {
        if (mode === 'film') {
          const wasPlaying = st.kind === 'film.playing';
          this.renderAt(0);
          if (wasPlaying) {
            this.tl.play();
            this.transition({ kind: 'film.playing' });
          } else {
            this.tl.pause();
            this.transition({ kind: 'film.paused' });
          }
          return;
        }
        this.dispatch({ type: 'TRAVEL_TO', label: beats[0]?.label ?? '' });
        return;
      }

      case 'ARRIVE': {
        if (st.kind === 'present.stepping') {
          this.tl.pause();
          this.tl.timeScale(1);
          this.tl.time(st.settleTime, true);
          render(beats[st.toIndex]!.state);
          this.transition({ kind: 'present.parked', beatIndex: st.toIndex });
          this.notifyBeat();
          return;
        }
        if (st.kind === 'present.traveling') {
          this.tl.pause();
          this.tl.timeScale(1);
          this.tl.time(st.targetTime, true);
          render(beats[st.targetIndex]!.state);
          this.transition({ kind: 'present.parked', beatIndex: st.targetIndex });
          this.notifyBeat();
        }
        return;
      }

      case 'TIMELINE_ENDED': {
        if (st.kind === 'film.playing') {
          this.tl.pause();
          this.transition({ kind: 'film.ended' });
        }
        return;
      }

      case 'EXTERNAL_SEEK': {
        this.tl.pause();
        this.tl.timeScale(1);
        this.tl.time(event.time, false);
        if (mode === 'film') {
          this.transition({ kind: 'film.paused' });
        } else {
          this.transition({ kind: 'present.parked', beatIndex: this.currentBeat() });
        }
        this.notifyBeat();
        this.onSeek?.(event.time);
        return;
      }
    }
  }

  // Convenience shims that all delegate directly into dispatch().
  playFilm(): void {
    this.dispatch({ type: 'PLAY' });
  }

  pauseFilm(): void {
    this.dispatch({ type: 'PAUSE' });
  }

  toggleFilm(): void {
    this.dispatch({ type: 'TOGGLE_PLAY' });
  }

  setMode(mode: Mode): void {
    this.dispatch({ type: 'SET_MODE', mode });
  }

  next(): void {
    this.dispatch({ type: 'NEXT_BEAT' });
  }

  prev(): void {
    this.dispatch({ type: 'PREV_BEAT' });
  }

  travelTo(label: string): void {
    this.dispatch({ type: 'TRAVEL_TO', label });
  }

  home(): void {
    this.dispatch({ type: 'HOME' });
  }

  skipBy(delta: number): void {
    this.dispatch({ type: 'SKIP', delta });
  }
}
