// Keys, clicks and URL state — translates user input directly into explicit
// TransportEvent dispatches.

import type { Captions } from './captions';
import type { Chrome } from './chrome';
import { isFilmPlaying } from './machine';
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

  window.addEventListener('keydown', (e) => {
    chrome.noteActivity();
    narration.unlock();
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        if (controller.mode === 'film') {
          controller.dispatch(e.shiftKey ? { type: 'NEXT_BEAT' } : { type: 'SKIP', delta: 5 });
          scrubber.reveal();
        } else {
          controller.dispatch({ type: 'NEXT_BEAT' });
        }
        break;
      case 'PageDown':
        e.preventDefault();
        controller.dispatch({ type: 'NEXT_BEAT' });
        if (controller.mode === 'film') scrubber.reveal();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (controller.mode === 'film') {
          controller.dispatch(e.shiftKey ? { type: 'PREV_BEAT' } : { type: 'SKIP', delta: -5 });
          scrubber.reveal();
        } else {
          controller.dispatch({ type: 'PREV_BEAT' });
        }
        break;
      case 'PageUp':
        e.preventDefault();
        controller.dispatch({ type: 'PREV_BEAT' });
        if (controller.mode === 'film') scrubber.reveal();
        break;
      case ' ':
        e.preventDefault();
        if (controller.mode === 'film') {
          controller.dispatch({ type: 'TOGGLE_PLAY' });
          scrubber.reveal();
        } else {
          controller.dispatch({ type: 'NEXT_BEAT' });
        }
        break;
      case 'p':
      case 'P':
        controller.dispatch({
          type: 'SET_MODE',
          mode: controller.mode === 'film' ? 'present' : 'film',
        });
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
        controller.dispatch({ type: 'HOME' });
        if (controller.mode === 'film') scrubber.reveal();
        break;
      case 'f':
      case 'F':
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen();
        break;
      default:
        break;
    }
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
    // Clicking solely to unlock blocked audio while film is playing keeps playback running.
    if (wasBlocked && isFilmPlaying(controller.state)) return;

    if (controller.mode === 'film') {
      controller.dispatch({ type: 'TOGGLE_PLAY' });
      scrubber.reveal();
    } else {
      controller.dispatch({ type: 'NEXT_BEAT' });
    }
  });
}
