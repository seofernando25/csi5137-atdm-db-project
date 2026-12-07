// Video player bar: play/pause, timecode, interactive seek track with scene &
// beat ticks, hover readout tooltip, captions/mute/mode toggles, and a subtle
// audio-unlock prompt when the browser blocks autoplay.

import gsap from 'gsap';
import manifest from '../data/manifest.json';
import type { Captions } from './captions';
import type { Narration } from './narration';
import type { Controller, Show } from './timeline';

interface SceneMeta {
  id: string;
  title: string;
}

const TITLES = new Map((manifest as SceneMeta[]).map((m) => [m.id, m.title]));
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const fmt = (s: number): string => {
  const safe = Math.max(0, Math.floor(s));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};

const ICON_PLAY =
  '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4 2.5 L13.5 8 L4 13.5 Z" fill="currentColor"/></svg>';
const ICON_PAUSE =
  '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="0.6" fill="currentColor"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="0.6" fill="currentColor"/></svg>';
const ICON_SOUND_ON =
  '<svg viewBox="0 0 18 16" width="16" height="15" aria-hidden="true"><path d="M2 5.5 H5.5 L10 2 V14 L5.5 10.5 H2 Z" fill="currentColor"/><path d="M12.5 5.2 C13.8 6.4 13.8 9.6 12.5 10.8 M14.6 3.2 C17 5.5 17 10.5 14.6 12.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const ICON_SOUND_OFF =
  '<svg viewBox="0 0 18 16" width="16" height="15" aria-hidden="true"><path d="M2 5.5 H5.5 L10 2 V14 L5.5 10.5 H2 Z" fill="currentColor"/><path d="M12.5 5.5 L16.5 10.5 M16.5 5.5 L12.5 10.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

export interface ScrubberDeps {
  viewport: HTMLElement;
  show: Show;
  controller: Controller;
  captions: Captions;
  narration: Narration;
}

export class Scrubber {
  private readonly show: Show;
  private readonly controller: Controller;
  private readonly captions: Captions;
  private readonly narration: Narration;

  private root: HTMLElement;
  private prompt: HTMLButtonElement;
  private playBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;
  private ccBtn: HTMLButtonElement;
  private modeBtn: HTMLButtonElement;
  private track: HTMLElement;
  private fill: HTMLElement;
  private head: HTMLElement;
  private tip: HTMLElement;
  private nowEl: HTMLElement;
  private sceneEl: HTMLElement;

  private dragging = false;
  private hovering = false;
  private tipVisible = false;
  private visible = false;
  private promptVisible = false;
  private lastPlaying: boolean | null = null;
  private wasPlaying = false;
  private hideCall?: gsap.core.Tween;

  constructor({ viewport, show, controller, captions, narration }: ScrubberDeps) {
    this.show = show;
    this.controller = controller;
    this.captions = captions;
    this.narration = narration;

    this.root = document.createElement('div');
    this.root.id = 'scrubber';
    this.root.innerHTML = `
      <div class="scrubber-bar">
        <button class="scrubber-btn scrubber-play" type="button" aria-label="Play or pause" title="Play / Pause (Space)">${ICON_PLAY}</button>
        <span class="scrubber-time"><span class="scrubber-now">0:00</span><span class="scrubber-sep">/</span><span class="scrubber-total">${fmt(show.totalDuration)}</span></span>
        <div class="scrubber-track" role="slider" tabindex="0" aria-label="Timeline"
             aria-valuemin="0" aria-valuemax="${Math.round(show.totalDuration)}" aria-valuenow="0">
          <div class="scrubber-rail">
            <div class="scrubber-fill"></div>
            <div class="scrubber-beat-ticks"></div>
            <div class="scrubber-ticks"></div>
          </div>
          <div class="scrubber-head"></div>
          <div class="scrubber-tip"></div>
        </div>
        <span class="scrubber-scene"></span>
        <button class="scrubber-btn scrubber-cc" type="button" aria-label="Toggle captions" title="Captions (C)">CC</button>
        <button class="scrubber-btn scrubber-mute" type="button" aria-label="Toggle mute" title="Mute (M)">${ICON_SOUND_ON}</button>
        <button class="scrubber-btn scrubber-mode" type="button" aria-label="Toggle mode" title="Film / Present (P)">FILM</button>
      </div>`;
    viewport.appendChild(this.root);

    this.prompt = document.createElement('button');
    this.prompt.id = 'audio-prompt';
    this.prompt.type = 'button';
    this.prompt.innerHTML = `${ICON_SOUND_OFF}<span>Click anywhere to enable narration audio</span>`;
    viewport.appendChild(this.prompt);

    this.playBtn = this.root.querySelector('.scrubber-play') as HTMLButtonElement;
    this.muteBtn = this.root.querySelector('.scrubber-mute') as HTMLButtonElement;
    this.ccBtn = this.root.querySelector('.scrubber-cc') as HTMLButtonElement;
    this.modeBtn = this.root.querySelector('.scrubber-mode') as HTMLButtonElement;
    this.track = this.root.querySelector('.scrubber-track') as HTMLElement;
    this.fill = this.root.querySelector('.scrubber-fill') as HTMLElement;
    this.head = this.root.querySelector('.scrubber-head') as HTMLElement;
    this.tip = this.root.querySelector('.scrubber-tip') as HTMLElement;
    this.nowEl = this.root.querySelector('.scrubber-now') as HTMLElement;
    this.sceneEl = this.root.querySelector('.scrubber-scene') as HTMLElement;

    const sceneTicks = this.root.querySelector('.scrubber-ticks') as HTMLElement;
    const beatTicks = this.root.querySelector('.scrubber-beat-ticks') as HTMLElement;
    let lastScene = '';
    for (const beat of show.beats) {
      const pct = `${(beat.begin / show.totalDuration) * 100}%`;
      if (beat.scene !== lastScene) {
        lastScene = beat.scene;
        if (beat.begin > 0) {
          const tick = document.createElement('i');
          tick.style.left = pct;
          sceneTicks.appendChild(tick);
        }
      } else {
        const tick = document.createElement('i');
        tick.style.left = pct;
        beatTicks.appendChild(tick);
      }
    }

    // Start hidden until pointer interaction so headless tests capture clean frames.
    gsap.set(this.root, { opacity: 0, y: 12 });
    gsap.set(this.head, { xPercent: -50, yPercent: -50, scale: 1 });
    gsap.set(this.tip, { xPercent: -50, opacity: 0, y: 4 });
    gsap.set(this.prompt, { xPercent: -50, opacity: 0, y: -12 });
    this.root.style.pointerEvents = 'none';
    this.prompt.style.pointerEvents = 'none';

    this.bindControls();
    this.bindPointer();
    this.syncControls();
  }

  private timeAt(clientX: number): number {
    const rect = this.track.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return ratio * this.show.totalDuration;
  }

  private describe(t: number): string {
    const beat = this.controller.beatAt(t);
    if (!beat) return fmt(t);
    const title = TITLES.get(beat.scene);
    return `${fmt(t)} · ${beat.label}${title ? ` · ${title}` : ''}`;
  }

  private setTip(show: boolean, clientX?: number): void {
    if (show && clientX !== undefined) {
      const t = this.timeAt(clientX);
      const pct = clamp((t / this.show.totalDuration) * 100, 4, 96);
      this.tip.textContent = this.describe(t);
      this.tip.style.left = `${pct}%`;
    }
    if (this.tipVisible !== show) {
      this.tipVisible = show;
      gsap.to(this.tip, {
        opacity: show ? 1 : 0,
        y: show ? 0 : 4,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  private setVisible(on: boolean): void {
    if (this.visible === on) return;
    this.visible = on;
    this.root.style.pointerEvents = on ? 'auto' : 'none';
    gsap.to(this.root, {
      opacity: on ? 1 : 0,
      y: on ? 0 : 12,
      duration: on ? 0.2 : 0.28,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    this.captions.setLift(on ? 116 : 0);
  }

  reveal(): void {
    this.setVisible(true);
    this.hideCall?.kill();
    this.hideCall = gsap.delayedCall(2.5, () => {
      if (this.hovering || this.dragging || (this.controller.mode === 'film' && this.controller.tl.paused())) {
        return;
      }
      this.setVisible(false);
    });
  }

  syncControls(): void {
    const playing = !this.controller.tl.paused() && !this.dragging;
    if (this.lastPlaying !== playing) {
      this.lastPlaying = playing;
      this.playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      this.playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }

    const muted = this.narration.muted;
    this.muteBtn.innerHTML = muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    this.muteBtn.classList.toggle('is-muted', muted);
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');

    this.ccBtn.classList.toggle('is-active', this.captions.enabled);
    this.modeBtn.textContent = this.controller.mode === 'film' ? 'FILM' : 'PRESENT';
    this.modeBtn.classList.toggle('is-active', this.controller.mode === 'present');

    const showPrompt =
      this.narration.blocked &&
      this.controller.mode === 'film' &&
      !this.controller.tl.paused();
    if (this.promptVisible !== showPrompt) {
      this.promptVisible = showPrompt;
      this.prompt.style.pointerEvents = showPrompt ? 'auto' : 'none';
      gsap.to(this.prompt, {
        opacity: showPrompt ? 1 : 0,
        y: showPrompt ? 0 : -12,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  paint(t: number): void {
    const total = this.show.totalDuration || 1;
    const ratio = clamp(t / total, 0, 1);
    const pct = `${ratio * 100}%`;
    this.fill.style.width = pct;
    this.head.style.left = pct;
    this.nowEl.textContent = fmt(t);
    this.track.setAttribute('aria-valuenow', String(Math.round(t)));

    const beat = this.controller.beatAt(t);
    if (beat) {
      const title = TITLES.get(beat.scene);
      const text = title ? `${beat.scene} · ${title}` : beat.label;
      if (this.sceneEl.textContent !== text) this.sceneEl.textContent = text;
    }

    const playing = !this.controller.tl.paused() && !this.dragging;
    if (this.lastPlaying !== playing) this.syncControls();
  }

  private bindControls(): void {
    this.playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.unlock();
      if (this.controller.mode === 'present') {
        this.controller.setMode('film');
      } else {
        this.controller.toggleFilm();
      }
      this.syncControls();
      this.reveal();
    });

    this.ccBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.captions.toggle();
      this.syncControls();
      this.reveal();
    });

    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.toggleMute();
      this.syncControls();
      this.reveal();
    });

    this.modeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.unlock();
      this.controller.setMode(this.controller.mode === 'film' ? 'present' : 'film');
      this.syncControls();
      this.reveal();
    });

    this.prompt.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.unlock();
      this.syncControls();
    });

    this.narration.onStateChange = () => this.syncControls();
    this.captions.onChange = () => this.syncControls();
  }

  private bindPointer(): void {
    const seek = (clientX: number): void => {
      const t = this.timeAt(clientX);
      this.controller.seekTo(t);
      this.paint(t);
      this.setTip(true, clientX);
    };

    this.track.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.narration.unlock();
      this.dragging = true;
      this.wasPlaying = !this.controller.tl.paused();
      this.controller.setScrubbing(true);
      this.controller.tl.pause();
      this.narration.stop();
      try {
        this.track.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or released pointer events may not be capturable.
      }
      gsap.to(this.head, { scale: 1.35, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
      seek(e.clientX);
      this.syncControls();
      this.reveal();
    });

    this.track.addEventListener('pointermove', (e) => {
      if (this.dragging) {
        seek(e.clientX);
        return;
      }
      this.setTip(true, e.clientX);
    });

    this.track.addEventListener('pointerleave', () => {
      if (!this.dragging) this.setTip(false);
    });

    const endDrag = (): void => {
      if (!this.dragging) return;
      this.dragging = false;
      this.controller.setScrubbing(false);
      gsap.to(this.head, { scale: 1, duration: 0.14, ease: 'power2.out', overwrite: 'auto' });
      if (!this.hovering) this.setTip(false);
      if (this.wasPlaying) {
        if (this.controller.tl.time() < this.show.totalDuration - 0.05) {
          this.controller.tl.play();
        }
      }
      this.syncControls();
      this.reveal();
    };

    this.track.addEventListener('pointerup', endDrag);
    this.track.addEventListener('pointercancel', endDrag);

    this.root.addEventListener('pointerenter', () => {
      this.hovering = true;
      this.hideCall?.kill();
      this.setVisible(true);
    });

    this.root.addEventListener('pointerleave', () => {
      this.hovering = false;
      this.setTip(false);
      this.reveal();
    });

    window.addEventListener('pointermove', () => this.reveal());
  }
}
