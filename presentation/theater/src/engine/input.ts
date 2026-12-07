// Keys, clicks and URL state.

import type { Captions } from './captions';
import type { Chrome } from './chrome';
import type { Narration } from './narration';
import type { Scrubber } from './scrubber';
import type { Controller, Mode } from './timeline';

export interface InputDeps {
  controller: Controller;
  chrome: Chrome;
  captions: Captions;
  narration: Narration;
  scrubber: Scrubber;
}

export function readUrl(): { mode?: Mode; label?: string } {
  const params = new URLSearchParams(location.search);
  const rawMode = params.get('mode');
  const mode: Mode | undefined = rawMode === 'present' ? 'present' : rawMode === 'film' ? 'film' : undefined;
  const label = location.hash.replace(/^#/, '') || undefined;
  return { mode, label };
}

export function bindInput({ controller, chrome, captions, narration, scrubber }: InputDeps): void {
  const viewport = document.getElementById('viewport');

  const stepBeatInFilm = (dir: 1 | -1): void => {
    const beats = controller.show.beats;
    const cur = controller.beatAt(controller.tl.time());
    const idx = cur ? cur.index : 0;
    const target = beats[Math.max(0, Math.min(beats.length - 1, idx + dir))];
    if (!target) return;
    const wasPlaying = !controller.tl.paused();
    controller.seekTo(target.begin);
    if (wasPlaying) controller.tl.play();
  };

  window.addEventListener('keydown', (e) => {
    chrome.noteActivity();
    narration.unlock();
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        if (controller.mode === 'film') {
          if (e.shiftKey) stepBeatInFilm(1);
          else controller.skipBy(5);
          scrubber.reveal();
        } else {
          controller.next();
        }
        break;
      case 'PageDown':
        e.preventDefault();
        if (controller.mode === 'film') {
          stepBeatInFilm(1);
          scrubber.reveal();
        } else {
          controller.next();
        }
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (controller.mode === 'film') {
          if (e.shiftKey) stepBeatInFilm(-1);
          else controller.skipBy(-5);
          scrubber.reveal();
        } else {
          controller.prev();
        }
        break;
      case 'PageUp':
        e.preventDefault();
        if (controller.mode === 'film') {
          stepBeatInFilm(-1);
          scrubber.reveal();
        } else {
          controller.prev();
        }
        break;
      case ' ':
        e.preventDefault();
        if (controller.mode === 'film') {
          controller.toggleFilm();
          scrubber.reveal();
        } else {
          controller.next();
        }
        break;
      case 'p':
      case 'P':
        controller.setMode(controller.mode === 'film' ? 'present' : 'film');
        break;
      case 'c':
      case 'C':
        captions.toggle();
        break;
      case 'm':
      case 'M':
        narration.toggleMute();
        scrubber.reveal();
        break;
      case 'g':
      case 'G':
        chrome.toggle('index');
        break;
      case '?':
        chrome.toggle('help');
        break;
      case 'Escape':
        chrome.close();
        break;
      case 'Home':
        e.preventDefault();
        controller.home();
        scrubber.reveal();
        break;
      case 'f':
      case 'F':
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen();
        break;
      default:
        break;
    }
    scrubber.syncControls();
  });

  viewport?.addEventListener('click', (e) => {
    const target = e.target as Element;
    if (
      target.closest('#chrome') ||
      target.closest('#scrubber') ||
      target.closest('#audio-prompt')
    ) {
      return;
    }
    const wasBlocked = narration.blocked;
    narration.unlock();
    // If clicking solely to unlock blocked audio while film is already playing,
    // keep the film playing instead of immediately pausing it.
    if (wasBlocked && controller.mode === 'film' && !controller.tl.paused()) {
      scrubber.syncControls();
      return;
    }
    if (controller.mode === 'film') {
      controller.toggleFilm();
      scrubber.reveal();
    } else {
      controller.next();
    }
    scrubber.syncControls();
  });
}
