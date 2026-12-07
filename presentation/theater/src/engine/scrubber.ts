// Video player HUD & timeline scrubber: subscribes reactively to TransportState,
// AudioState, and CaptionState with explicit HudVisibility and TrackPointerState
// models — zero scattered sync calls or polling.

import gsap from 'gsap';
import manifest from '../data/manifest.json';
import type { Captions } from './captions';
import {
  isFilmPlaying,
  modeOf,
  type HudVisibility,
  type TrackPointerState,
} from './machine';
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

  private readonly root: HTMLElement;
  private readonly prompt: HTMLButtonElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly muteBtn: HTMLButtonElement;
  private readonly ccBtn: HTMLButtonElement;
  private readonly modeBtn: HTMLButtonElement;
  private readonly track: HTMLElement;
  private readonly fill: HTMLElement;
  private readonly head: HTMLElement;
  private readonly tip: HTMLElement;
  private readonly nowEl: HTMLElement;
  private readonly sceneEl: HTMLElement;

  private hud: HudVisibility = 'hidden';
  private trackState: TrackPointerState = { kind: 'idle' };
  private barHovered = false;
  private promptShown = false;
  private shownPlayIcon: boolean | null = null;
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
        <button class="scrubber-btn scrubber-play" type="button" aria-label="Play" title="Play / Pause (Space)">${ICON_PLAY}</button>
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

    gsap.set(this.root, { opacity: 0, y: 12 });
    gsap.set(this.head, { xPercent: -50, yPercent: -50, scale: 1 });
    gsap.set(this.tip, { xPercent: -50, opacity: 0, y: 4 });
    gsap.set(this.prompt, { xPercent: -50, opacity: 0, y: -12 });
    this.root.style.pointerEvents = 'none';
    this.prompt.style.pointerEvents = 'none';

    this.bindControls();
    this.bindPointer();

    // Subscribe directly to all three explicit state machines.
    this.controller.subscribe(() => this.renderControls());
    this.narration.subscribe(() => this.renderControls());
    this.captions.subscribe(() => this.renderControls());
    this.renderControls();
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

  private setTrackState(next: TrackPointerState): void {
    const prev = this.trackState;
    this.trackState = next;
    const wasTip = prev.kind !== 'idle';
    const isTip = next.kind !== 'idle';
    if (next.kind !== 'idle') {
      const pct = clamp((next.time / this.show.totalDuration) * 100, 4, 96);
      this.tip.textContent = this.describe(next.time);
      this.tip.style.left = `${pct}%`;
    }
    if (wasTip !== isTip) {
      gsap.to(this.tip, {
        opacity: isTip ? 1 : 0,
        y: isTip ? 0 : 4,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    const wasDrag = prev.kind === 'dragging';
    const isDrag = next.kind === 'dragging';
    if (wasDrag !== isDrag) {
      gsap.to(this.head, {
        scale: isDrag ? 1.35 : 1,
        duration: 0.12,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  private shouldPin(): boolean {
    const st = this.controller.state;
    return (
      this.barHovered ||
      this.trackState.kind === 'dragging' ||
      st.kind === 'film.paused' ||
      st.kind === 'film.ended'
    );
  }

  private setHud(next: HudVisibility): void {
    const wasShown = this.hud !== 'hidden';
    const isShown = next !== 'hidden';
    this.hud = next;
    this.hideCall?.kill();

    if (wasShown !== isShown) {
      this.root.style.pointerEvents = isShown ? 'auto' : 'none';
      gsap.to(this.root, {
        opacity: isShown ? 1 : 0,
        y: isShown ? 0 : 12,
        duration: isShown ? 0.2 : 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      this.captions.setLift(isShown ? 116 : 0);
    }

    if (next === 'visible') {
      this.hideCall = gsap.delayedCall(2.5, () => {
        if (this.shouldPin()) {
          this.setHud('pinned');
        } else {
          this.setHud('hidden');
        }
      });
    }
  }

  reveal(): void {
    this.setHud(this.shouldPin() ? 'pinned' : 'visible');
  }

  private renderControls(): void {
    const tr = this.controller.state;
    const au = this.narration.state;
    const cap = this.captions.state;
    const mode = modeOf(tr);
    const playing = isFilmPlaying(tr);

    if (this.shownPlayIcon !== playing) {
      this.shownPlayIcon = playing;
      this.playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      this.playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }

    this.muteBtn.innerHTML = au.muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    this.muteBtn.classList.toggle('is-muted', au.muted);
    this.muteBtn.setAttribute('aria-label', au.muted ? 'Unmute' : 'Mute');

    this.ccBtn.classList.toggle('is-active', cap.enabled);
    this.modeBtn.textContent = mode === 'film' ? 'FILM' : 'PRESENT';
    this.modeBtn.classList.toggle('is-active', mode === 'present');

    // Audio prompt is ONLY shown while actively playing film mode with blocked Web Audio.
    const showPrompt = playing && au.blocked;
    if (this.promptShown !== showPrompt) {
      this.promptShown = showPrompt;
      this.prompt.style.pointerEvents = showPrompt ? 'auto' : 'none';
      gsap.to(this.prompt, {
        opacity: showPrompt ? 1 : 0,
        y: showPrompt ? 0 : -12,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    // Unpin HUD if film resumed playing while bar is no longer hovered.
    if (this.hud === 'pinned' && !this.shouldPin()) {
      this.setHud('visible');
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
  }

  private bindControls(): void {
    this.playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.unlock();
      this.controller.dispatch({ type: 'TOGGLE_PLAY' });
      this.reveal();
    });

    this.ccBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.captions.toggle();
      this.reveal();
    });

    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.toggleMute();
      this.reveal();
    });

    this.modeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.unlock();
      const next = this.controller.mode === 'film' ? 'present' : 'film';
      this.controller.dispatch({ type: 'SET_MODE', mode: next });
      this.reveal();
    });

    this.prompt.addEventListener('click', (e) => {
      e.stopPropagation();
      this.narration.unlock();
    });
  }

  private bindPointer(): void {
    this.track.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.narration.unlock();
      try {
        this.track.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or released pointer events may not be capturable.
      }
      const time = this.timeAt(e.clientX);
      this.controller.dispatch({ type: 'SCRUB_START', time });
      this.setTrackState({ kind: 'dragging', time, clientX: e.clientX });
      this.paint(time);
      this.reveal();
    });

    this.track.addEventListener('pointermove', (e) => {
      const time = this.timeAt(e.clientX);
      if (this.trackState.kind === 'dragging') {
        this.controller.dispatch({ type: 'SCRUB_MOVE', time });
        this.setTrackState({ kind: 'dragging', time, clientX: e.clientX });
        this.paint(time);
        return;
      }
      this.setTrackState({ kind: 'hovering', time, clientX: e.clientX });
    });

    this.track.addEventListener('pointerleave', () => {
      if (this.trackState.kind !== 'dragging') {
        this.setTrackState({ kind: 'idle' });
      }
    });

    const endDrag = (): void => {
      if (this.trackState.kind !== 'dragging') return;
      this.controller.dispatch({ type: 'SCRUB_END' });
      this.setTrackState({ kind: 'idle' });
      this.reveal();
    };

    this.track.addEventListener('pointerup', endDrag);
    this.track.addEventListener('pointercancel', endDrag);

    this.root.addEventListener('pointerenter', () => {
      this.barHovered = true;
      this.setHud('pinned');
    });

    this.root.addEventListener('pointerleave', () => {
      this.barHovered = false;
      if (this.trackState.kind !== 'dragging') this.setTrackState({ kind: 'idle' });
      this.reveal();
    });

    window.addEventListener('pointermove', () => this.reveal());
  }
}
