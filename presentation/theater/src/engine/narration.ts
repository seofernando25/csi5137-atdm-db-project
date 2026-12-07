// Web Audio narration engine: plays continuous AudioSpans with sample-accurate
// seeking, preloaded AudioBuffers, click-free gain ramps, persistent autoplay
// unlock, and hardware-clock sync so speech, subtitles, and animations stay
// locked together without drift or stutter.

import type { AudioSpan, NarrationWord } from './timeline';

export type { AudioSpan, NarrationWord };

const FADE_SEC = 0.012;
const RE_SYNC_THRESHOLD = 0.45;

export function spanAt(spans: AudioSpan[], t: number): AudioSpan | undefined {
  for (const s of spans) {
    if (t >= s.start && t < s.end) return s;
  }
  return undefined;
}

export function activeWord(words: NarrationWord[], local: number): number {
  let index = -1;
  for (let i = 0; i < words.length; i++) {
    if (local >= words[i]!.t - 0.04) index = i;
    else break;
  }
  return index;
}

type AudioContextCtor = typeof AudioContext;

function createAudioContext(): AudioContext | null {
  const Ctor =
    (window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor })
      .AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

export class Narration {
  private readonly spans: AudioSpan[];
  private ctx: AudioContext | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();

  private activeSpan: AudioSpan | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeGain: GainNode | null = null;
  private startedAtCtx = 0;
  private startedOffset = 0;

  private wantPlay = false;
  private lastBlocked = false;
  private unlockBound = false;

  muted = false;
  onStateChange?: () => void;

  constructor(spans: AudioSpan[]) {
    this.spans = spans;
    this.bindUnlock();
  }

  private bindUnlock(): void {
    if (this.unlockBound) return;
    this.unlockBound = true;
    const onGesture = (): void => {
      this.unlock();
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', onGesture, true);
        window.removeEventListener('keydown', onGesture, true);
        this.unlockBound = false;
      }
    };
    window.addEventListener('pointerdown', onGesture, true);
    window.addEventListener('keydown', onGesture, true);
  }

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      this.ctx = createAudioContext();
      if (this.ctx) {
        this.ctx.addEventListener('statechange', () => this.checkBlockedChange());
      }
    }
    return this.ctx;
  }

  /** Call synchronously inside a user gesture (click / keydown) to unlock Web Audio. */
  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => this.checkBlockedChange()).catch(() => undefined);
    }
    this.checkBlockedChange();
  }

  get blocked(): boolean {
    if (!this.wantPlay || this.muted) return false;
    return !this.ctx || this.ctx.state !== 'running';
  }

  get currentLabel(): string {
    return this.activeSpan?.id ?? '';
  }

  get audioTime(): number {
    if (!this.activeSpan || !this.activeSource || !this.ctx) return 0;
    const elapsed = Math.max(0, this.ctx.currentTime - this.startedAtCtx);
    return Math.min(this.activeSpan.duration, this.startedOffset + elapsed);
  }

  get audioDuration(): number {
    return this.activeSpan?.duration ?? 0;
  }

  get paused(): boolean {
    return !this.activeSource || !this.ctx || this.ctx.state !== 'running';
  }

  spanFor(t: number): AudioSpan | undefined {
    return spanAt(this.spans, t);
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopActive();
    } else {
      this.unlock();
    }
    this.onStateChange?.();
    return this.muted;
  }

  setMuted(muted: boolean): void {
    if (this.muted === muted) return;
    this.toggleMute();
  }

  /** Silence playback immediately (used on seek/scrub start). */
  stop(): void {
    this.stopActive();
  }

  private checkBlockedChange(): void {
    const b = this.blocked;
    if (b !== this.lastBlocked) {
      this.lastBlocked = b;
      this.onStateChange?.();
    }
  }

  private prefetchAround(span: AudioSpan): void {
    const idx = this.spans.indexOf(span);
    if (idx < 0) return;
    for (let k = 0; k <= 2; k++) {
      const next = this.spans[idx + k];
      if (next) void this.loadBuffer(next);
    }
  }

  private loadBuffer(span: AudioSpan): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(span.audio);
    if (cached) return Promise.resolve(cached);
    const pending = this.loading.get(span.audio);
    if (pending) return pending;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const p = fetch(span.audio)
      .then((res) => {
        if (!res.ok) throw new Error(`audio HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((ab) => ctx.decodeAudioData(ab))
      .then((buf) => {
        this.buffers.set(span.audio, buf);
        this.loading.delete(span.audio);
        return buf;
      })
      .catch(() => {
        this.loading.delete(span.audio);
        return null;
      });
    this.loading.set(span.audio, p);
    return p;
  }

  private stopActive(): void {
    const src = this.activeSource;
    const gain = this.activeGain;
    const ctx = this.ctx;
    this.activeSource = null;
    this.activeGain = null;
    this.activeSpan = null;
    if (!src) return;
    src.onended = null;
    if (gain && ctx && ctx.state === 'running') {
      const now = ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, now + FADE_SEC);
        src.stop(now + FADE_SEC + 0.004);
      } catch {
        try {
          src.stop();
        } catch {
          // Already stopped.
        }
      }
    } else {
      try {
        src.stop();
      } catch {
        // Already stopped.
      }
    }
  }

  private startSpan(span: AudioSpan, buffer: AudioBuffer, offset: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const clamped = Math.max(0, Math.min(buffer.duration - 0.01, offset));
    if (clamped >= buffer.duration - 0.02) return;

    this.stopActive();

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE_SEC);
    gain.connect(ctx.destination);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(gain);
    src.onended = () => {
      if (this.activeSource === src) {
        this.activeSource = null;
        this.activeGain = null;
        this.activeSpan = null;
      }
    };

    try {
      src.start(now, clamped);
    } catch {
      gain.disconnect();
      return;
    }

    this.activeSpan = span;
    this.activeSource = src;
    this.activeGain = gain;
    this.startedAtCtx = now;
    this.startedOffset = clamped;
  }

  /**
   * Synchronize narration to master timeline position `t`.
   * Returns the audio-clock master timestamp when actively playing smoothly so
   * the caller can keep the visual timeline locked to the hardware audio clock,
   * or `null` when silent / paused / buffering / blocked.
   */
  sync(t: number, shouldPlay: boolean): number | null {
    this.wantPlay = shouldPlay;
    const span = spanAt(this.spans, t);

    if (!shouldPlay || this.muted) {
      this.stopActive();
      this.checkBlockedChange();
      return null;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      this.checkBlockedChange();
      return null;
    }

    if (span) {
      this.prefetchAround(span);
    }

    if (ctx.state !== 'running') {
      this.stopActive();
      this.checkBlockedChange();
      return null;
    }
    this.checkBlockedChange();

    if (!span) {
      this.stopActive();
      return null;
    }

    const local = t - span.start;
    if (local < 0 || local >= span.duration - 0.02) {
      this.stopActive();
      return null;
    }

    // Already playing this span: check whether we're smoothly in lockstep.
    if (this.activeSpan?.id === span.id && this.activeSource) {
      const audioLocal = this.startedOffset + (ctx.currentTime - this.startedAtCtx);
      const audioMasterT = span.start + audioLocal;
      if (audioLocal >= span.duration - 0.01) {
        this.stopActive();
        return null;
      }
      if (Math.abs(audioMasterT - t) <= RE_SYNC_THRESHOLD) {
        return audioMasterT;
      }
      // Large external jump (seek/skip): restart cleanly at the new offset.
    }

    const buffer = this.buffers.get(span.audio);
    if (buffer) {
      this.startSpan(span, buffer, local);
    } else {
      void this.loadBuffer(span);
    }
    return null;
  }
}
