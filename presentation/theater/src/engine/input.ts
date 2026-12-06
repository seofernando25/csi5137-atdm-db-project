// Keys, clicks and URL state.

import type { Captions } from './captions';
import type { Chrome } from './chrome';
import type { Controller, Mode } from './timeline';

export interface InputDeps {
  controller: Controller;
  chrome: Chrome;
  captions: Captions;
}

export function readUrl(): { mode?: Mode; label?: string } {
  const params = new URLSearchParams(location.search);
  const rawMode = params.get('mode');
  const mode: Mode | undefined = rawMode === 'present' ? 'present' : rawMode === 'film' ? 'film' : undefined;
  const label = location.hash.replace(/^#/, '') || undefined;
  return { mode, label };
}

export function bindInput({ controller, chrome, captions }: InputDeps): void {
  const viewport = document.getElementById('viewport');

  window.addEventListener('keydown', (e) => {
    chrome.noteActivity();
    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
        e.preventDefault();
        controller.next();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        controller.prev();
        break;
      case ' ':
        e.preventDefault();
        if (controller.mode === 'film') controller.toggleFilm();
        else controller.next();
        break;
      case 'p':
      case 'P':
        controller.setMode(controller.mode === 'film' ? 'present' : 'film');
        break;
      case 'c':
      case 'C':
        captions.toggle();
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
    if (target.closest('#chrome')) return;
    if (controller.mode === 'film') controller.toggleFilm();
    else controller.next();
  });
}
