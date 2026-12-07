// One master timeline: every scene in order, beat labels, speech-choreographed
// holds, continuous audio spans, and the film/present controller (play, pause,
// seek, skip, next, previous, travel).

import gsap from 'gsap';
import narrationData from '../data/narration.json';
import { render } from './render';
import { emptyState, type Scene, type StageState } from './state';
import { buildTransition, renderStart } from './transition';
import { region } from './world';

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
// Each scene can place one or more audio clips across its beats, and trigger
// sub-beats at exact Whisper word timestamps so visual transitions happen ON
// the spoken cue instead of leaving empty screens or 20-second silent holds.

interface ClipPlacement {
  clip: string; // key in narration.json
  beat: string; // beat label whose `begin` anchors this clip
  delay?: number; // seconds after beat.begin (default 0)
  after?: string; // optional: place after a previous clip in the same beat (+ gap)
  gap?: number; // gap after previous clip (default 0.35)
}

interface CueSplit {
  clip: string; // key in narration.json
  phrase: string; // first few words where this beat should fire
  lead?: number; // seconds before the phrase to start the animation (default 0.15)
  fallback: number; // fallback offset into the clip if phrase isn't found
}

interface SceneChoreo {
  clips: ClipPlacement[];
  // For beats that start mid-clip: map beat label -> CueSplit inside that clip.
  splits?: Record<string, CueSplit>;
  // Fixed silent duration for beats intentionally without narration (e.g. 5s title card).
  silentDuration?: Record<string, number>;
  // Breathing room after the last clip finishing on a beat (default 0.55s).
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

/** Plan target beat durations (in seconds) and audio clip start offsets for one scene. */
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
    // Fallback for any scene without narration clips (e.g. future S11-S26 before TTS).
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

  // Group beats by which audio clip (or silent hold) governs them.
  const beatLabels = scene.beats.map((b) => b.label);
  const clipStartById = new Map<string, number>();
  const clipEndById = new Map<string, number>();
  const beatStart = new Array<number>(scene.beats.length).fill(0);
  const beatDur = new Array<number>(scene.beats.length).fill(0);
  const placedClips: Array<{ id: string; clip: NarrationClip; offsetInScene: number }> = [];

  // Map each beat to clips that anchor on it.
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
    beatStart[i] = cursor;

    // Place any clips anchored on this beat.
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

    // Look ahead: does the NEXT beat split an already-running clip?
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

    // Otherwise, check if this beat itself was split from an earlier clip (and is the last beat of that clip).
    const ownSplit = choreo.splits?.[label];
    const tail = choreo.tail?.[label] ?? 0.55;
    if (ownSplit && clipEndById.has(ownSplit.clip)) {
      const targetEnd = clipEndById.get(ownSplit.clip)! + tail;
      const dur = Math.max(motion, targetEnd - cursor);
      beatDur[i] = dur;
      cursor += dur;
      continue;
    }

    // If clips were anchored on this beat (and not split by the next beat), finish after them.
    if (anchored.length > 0) {
      const targetEnd = lastAnchoredEnd + tail;
      const dur = Math.max(motion, targetEnd - cursor);
      beatDur[i] = dur;
      cursor += dur;
      continue;
    }

    // Intentionally silent beat (e.g. S03.c3 title slide).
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

  // Ensure the master timeline's own duration covers the final beat's hold,
  // so film playback holds through the end of the final beat instead of stopping early.
  if (t > tl.duration()) {
    tl.to({}, { duration: t - tl.duration() }, tl.duration());
  }

  const filmDuration = scenes
    .filter((s) => s.id !== 'QA')
    .reduce((sum, s) => sum + s.filmDuration, 0);

  return { scenes, beats, audioSpans, tl, filmDuration, totalDuration: t, labels };
}

export type Mode = 'film' | 'present';

export class Controller {
  readonly show: Show;
  mode: Mode = 'film';
  private target = 0;
  private dir: 1 | -1 = 1;
  private watching = false;
  private lastBeat = -1;
  private scrubbing = false;
  onBeat?: (beat: BuiltBeat) => void;
  onMode?: (mode: Mode) => void;
  onPlayState?: (playing: boolean) => void;
  onSeek?: (t: number) => void;

  constructor(show: Show) {
    this.show = show;
    show.tl.eventCallback('onUpdate', () => this.watch());
    show.tl.eventCallback('onComplete', () => {
      this.tl.pause();
      this.onPlayState?.(false);
    });
  }

  get tl(): gsap.core.Timeline {
    return this.show.tl;
  }

  get isScrubbing(): boolean {
    return this.scrubbing;
  }

  /** True when the timeline is actively playing forward at 1x film speed (not scrubbing/reversing/traveling). */
  get isPlayingAudio(): boolean {
    return (
      !this.tl.paused() &&
      !this.tl.reversed() &&
      !this.scrubbing &&
      Math.abs(this.tl.timeScale() - 1) < 0.01
    );
  }

  setScrubbing(active: boolean): void {
    this.scrubbing = active;
  }

  /** Settled beat index (for present mode stepping & backwards-compatible hooks). */
  currentBeat(): number {
    const t = this.tl.time();
    let idx = 0;
    for (let i = 0; i < this.show.beats.length; i++) {
      if (this.show.beats[i]!.end <= t + 0.02) idx = i;
    }
    return idx;
  }

  /** Active beat covering timestamp `t` (begin <= t < holdEnd). */
  beatAt(t: number): BuiltBeat | undefined {
    const beats = this.show.beats;
    if (!beats.length) return undefined;
    for (const beat of beats) {
      if (t >= beat.begin && t < beat.holdEnd) return beat;
    }
    return t >= this.show.totalDuration - 0.001 ? beats[beats.length - 1] : beats[0];
  }

  private notifyBeat(): void {
    const idx = this.currentBeat();
    if (idx !== this.lastBeat) {
      this.lastBeat = idx;
      const b = this.show.beats[idx];
      if (b) this.onBeat?.(b);
    }
  }

  private watch(): void {
    if (!this.watching) {
      this.notifyBeat();
      return;
    }
    const t = this.tl.time();
    if (this.dir > 0 && t >= this.target - 0.001) this.arrive();
    else if (this.dir < 0 && t <= this.target + 0.001) this.arrive();
    else this.notifyBeat();
  }

  private arrive(): void {
    this.watching = false;
    const tl = this.tl;
    tl.pause();
    tl.time(this.target, false);
    tl.timeScale(1);
    this.notifyBeat();
    this.onPlayState?.(false);
  }

  /** Random-access seek that guarantees exact stage state with zero leftover nodes from other scenes. */
  seekTo(rawTime: number): void {
    const t = Math.max(0, Math.min(this.show.totalDuration, rawTime));
    this.watching = false;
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
  }

  skipBy(delta: number): void {
    const wasPlaying = !this.tl.paused();
    this.seekTo(this.tl.time() + delta);
    if (wasPlaying) this.tl.play();
  }

  playFilm(): void {
    this.mode = 'film';
    this.watching = false;
    if (this.tl.time() >= this.show.totalDuration - 0.05) {
      this.seekTo(0);
    }
    this.tl.timeScale(1);
    this.tl.play();
    this.onMode?.(this.mode);
    this.onPlayState?.(true);
  }

  pauseFilm(): void {
    this.watching = false;
    this.tl.pause();
    this.onPlayState?.(false);
  }

  toggleFilm(): void {
    if (this.tl.paused()) this.playFilm();
    else this.pauseFilm();
  }

  setMode(mode: Mode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.watching = false;
    if (mode === 'film') {
      if (this.tl.time() >= this.show.totalDuration - 0.05) this.seekTo(0);
      this.tl.timeScale(1);
      this.tl.play();
      this.onPlayState?.(true);
    } else {
      this.tl.pause();
      this.onPlayState?.(false);
    }
    this.onMode?.(mode);
    this.notifyBeat();
  }

  next(): void {
    if (this.watching) {
      this.tl.timeScale(3);
      return;
    }
    const i = this.currentBeat();
    const target = this.show.beats[i + 1];
    if (!target) return;
    this.mode = 'present';
    this.dir = 1;
    this.target = target.end;
    this.watching = true;
    this.tl.timeScale(1);
    this.tl.time(target.begin, false);
    this.tl.play();
    this.onMode?.(this.mode);
  }

  prev(): void {
    if (this.watching) {
      this.tl.timeScale(3);
      return;
    }
    const i = this.currentBeat();
    const target = this.show.beats[i - 1];
    if (!target) return;
    this.mode = 'present';
    this.dir = -1;
    this.target = target.end;
    this.watching = true;
    this.tl.timeScale(1.5);
    this.tl.reverse();
    this.onMode?.(this.mode);
  }

  travelTo(label: string): void {
    const beat = this.show.beats.find((b) => b.label === label);
    if (!beat) return;
    if (this.mode === 'film') {
      const wasPlaying = !this.tl.paused();
      this.seekTo(beat.begin);
      if (wasPlaying) this.tl.play();
      return;
    }
    const target = this.show.labels[label];
    if (target === undefined) return;
    const now = this.tl.time();
    const dist = Math.abs(target - now);
    if (dist < 0.01) return;
    this.mode = 'present';
    this.watching = true;
    this.dir = target > now ? 1 : -1;
    this.target = target;
    const wall = Math.min(2.5, dist);
    this.tl.timeScale(dist / wall);
    if (this.dir > 0) this.tl.play();
    else this.tl.reverse();
  }

  home(): void {
    if (this.mode === 'film') {
      const wasPlaying = !this.tl.paused();
      this.seekTo(0);
      if (wasPlaying) this.tl.play();
      return;
    }
    this.travelTo(this.show.beats[0]?.label ?? '');
  }
}
