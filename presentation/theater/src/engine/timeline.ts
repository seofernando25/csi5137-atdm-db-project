// One master timeline: every scene in order, beat labels, holds, and the
// film/present controller (next, previous, travel). Seeking is only used for
// the load-time URL state and by tests.

import gsap from 'gsap';
import { buildTransition } from './transition';
import { emptyState, type Scene, type StageState } from './state';
import { region } from './world';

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
  tl: gsap.core.Timeline;
  filmDuration: number;
  totalDuration: number;
  labels: Record<string, number>;
}

export function buildShow(scenes: Scene[]): Show {
  const beats: BuiltBeat[] = [];
  const states: StageState[] = [];
  let prev: StageState | null = null;

  for (const scene of scenes) {
    const weights = scene.beats.map((b) => b.weight ?? 1);
    const weightSum = weights.reduce((a, b) => a + b, 0);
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
    void weightSum;
  }

  const tl = gsap.timeline({ paused: true });
  const labels: Record<string, number> = {};
  let t = 0;
  let beatIndex = 0;

  for (const scene of scenes) {
    const weights = scene.beats.map((b) => b.weight ?? 1);
    const weightSum = weights.reduce((a, b) => a + b, 0);
    for (const beat of scene.beats) {
      const built = beats[beatIndex]!;
      const share = (scene.filmDuration * (beat.weight ?? 1)) / weightSum;
      {
        const to = states[beatIndex]!;
        // The very first beat is built in front of the audience from blank paper.
        const from = beatIndex === 0 ? emptyState({ ...to.camera }) : states[beatIndex - 1]!;
        const ctx = { scene: scene.id, beat: beat.label, region: region(scene.id) };
        const tr = buildTransition(from, to, {
          cues: beat.cues,
          flourish: beat.flourish,
          ctx,
        });
        built.begin = t;
        tl.addLabel(`${beat.label}.begin`, t);
        tl.add(tr.tl, t);
        built.end = t + tr.duration;
        labels[`${beat.label}.begin`] = t;
        labels[`${beat.label}.end`] = built.end;
        labels[beat.label] = built.end;
        tl.addLabel(`${beat.label}.end`, built.end);
        tl.addLabel(beat.label, built.end);
        t = built.end;
      }
      const hold = share - (built.end - built.begin);
      if (hold < -0.001) {
        throw new Error(
          `timeline: ${beat.label} motion is ${(built.end - built.begin).toFixed(2)}s ` +
            `but its share of ${scene.id} is ${share.toFixed(2)}s`,
        );
      }
      t += Math.max(0, hold);
      built.holdEnd = t;
      beatIndex++;
    }
  }

  const filmDuration = scenes
    .filter((s) => s.id !== 'QA')
    .reduce((sum, s) => sum + s.filmDuration, 0);

  return { scenes, beats, tl, filmDuration, totalDuration: t, labels };
}

export type Mode = 'film' | 'present';

export class Controller {
  readonly show: Show;
  mode: Mode = 'film';
  private target = 0;
  private dir: 1 | -1 = 1;
  private watching = false;
  private lastBeat = -1;
  onBeat?: (beat: BuiltBeat) => void;
  onMode?: (mode: Mode) => void;

  constructor(show: Show) {
    this.show = show;
    show.tl.eventCallback('onUpdate', () => this.watch());
  }

  get tl(): gsap.core.Timeline {
    return this.show.tl;
  }

  currentBeat(): number {
    const t = this.tl.time();
    let idx = 0;
    for (let i = 0; i < this.show.beats.length; i++) {
      if (this.show.beats[i]!.end <= t + 0.02) idx = i;
    }
    return idx;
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
  }

  playFilm(): void {
    this.mode = 'film';
    this.watching = false;
    this.tl.timeScale(1);
    this.tl.play();
    this.onMode?.(this.mode);
  }

  pauseFilm(): void {
    this.tl.pause();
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
      this.tl.timeScale(1);
      this.tl.play();
    } else {
      this.tl.pause();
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
  }

  travelTo(label: string): void {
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
    this.travelTo(this.show.beats[0]?.label ?? '');
  }
}
