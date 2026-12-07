// window.__theater: the small deterministic surface the specs drive.

import { snapshot, render } from './render';
import type { Narration } from './narration';
import type { AudioSpan, Controller, Show } from './timeline';

export interface TheaterHooks {
  ready: Promise<void>;
  duration(): number;
  labels(): Record<string, number>;
  seek(t: number): void;
  mode(): 'film' | 'present';
  scene(): string;
  beats(): Array<{ label: string; scene: string; begin: number; end: number; holdEnd: number }>;
  audioSpans(): Array<Pick<AudioSpan, 'id' | 'audio' | 'start' | 'end' | 'duration'>>;
  currentTime(): number;
  paused(): boolean;
  renderBeat(label: string): boolean;
  stateAt(label: string): unknown;
  snapshot(): unknown;
  camera(): string;
  next(): void;
  prev(): void;
  travelTo(label: string): void;
  setMode(mode: 'film' | 'present'): void;
  narration(): {
    label: string;
    time: number;
    duration: number;
    muted: boolean;
    paused: boolean;
    blocked: boolean;
  } | null;
}

declare global {
  interface Window {
    __theater: TheaterHooks;
  }
}

export function installHooks(
  show: Show,
  controller: Controller,
  ready: Promise<void>,
  narration?: Narration,
): void {
  const beatByLabel = (label: string) => show.beats.find((b) => b.label === label);

  window.__theater = {
    ready,
    duration: () => show.totalDuration,
    labels: () => ({ ...show.labels }),
    seek: (t) => {
      controller.tl.pause();
      controller.tl.time(t, false);
    },
    mode: () => controller.mode,
    scene: () => show.beats[controller.currentBeat()]?.label ?? '',
    beats: () =>
      show.beats.map((b) => ({
        label: b.label,
        scene: b.scene,
        begin: b.begin,
        end: b.end,
        holdEnd: b.holdEnd,
      })),
    audioSpans: () =>
      show.audioSpans.map((s) => ({
        id: s.id,
        audio: s.audio,
        start: s.start,
        end: s.end,
        duration: s.duration,
      })),
    currentTime: () => controller.tl.time(),
    paused: () => controller.tl.paused(),
    renderBeat: (label) => {
      const beat = beatByLabel(label);
      if (!beat) return false;
      render(beat.state);
      return true;
    },
    stateAt: (label) => beatByLabel(label)?.state,
    snapshot: () => snapshot(),
    camera: () => document.getElementById('world')?.style.transform ?? '',
    next: () => controller.next(),
    prev: () => controller.prev(),
    travelTo: (label) => controller.travelTo(label),
    setMode: (mode) => controller.setMode(mode),
    narration: () =>
      narration
        ? {
            label: narration.currentLabel,
            time: narration.audioTime,
            duration: narration.audioDuration,
            muted: narration.muted,
            paused: narration.paused,
            blocked: narration.blocked,
          }
        : null,
  };
}
