import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import './styles.css';

import gsap from 'gsap';
import { initCamera } from './engine/camera';
import { Captions } from './engine/captions';
import { Chrome } from './engine/chrome';
import { DragIslands } from './engine/drag';
import { installHooks } from './engine/hooks';
import { bindInput, readUrl } from './engine/input';
import { buildWorld, render } from './engine/render';
import { setupStage } from './engine/stage';
import { buildShow, Controller } from './engine/timeline';
import { renderStart } from './engine/transition';
import { scenes } from './scenes/index';

async function boot(): Promise<void> {
  await document.fonts.ready;

  const viewport = document.getElementById('viewport') as HTMLElement;
  const stage = document.getElementById('stage') as HTMLElement;
  const world = document.getElementById('world') as HTMLElement;
  setupStage(viewport, stage);
  initCamera(world, stage);

  const show = buildShow(scenes);
  buildWorld(show.beats.map((b) => b.state));

  const controller = new Controller(show);
  renderStart(show.beats[0]!.state);

  const chrome = new Chrome(
    document.getElementById('chrome') as HTMLElement,
    show.scenes.map((s) => ({ label: s.id, title: sceneTitle(s.id) })),
    (label) => controller.travelTo(label),
    () => controller.mode.toUpperCase(),
  );
  const captions = new Captions(document.getElementById('captions') as HTMLElement);

  controller.onBeat = (beat) => {
    captions.show(beat.label);
    history.replaceState(null, '', `?mode=${controller.mode}#${beat.label}`);
  };
  controller.onMode = () => chrome.show('mode');

  const url = readUrl();
  if (url.label) {
    const beat = show.beats.find((b) => b.label === url.label);
    if (beat) {
      render(beat.state);
      show.tl.time(beat.end, true);
    }
  }
  if (url.mode === 'present') controller.setMode('present');
  else controller.playFilm();

  installHooks(show, controller, Promise.resolve());
  bindInput({ controller, chrome, captions });
  new DragIslands(controller, stage);

  gsap.to(stage, { opacity: 1, duration: 0.6, ease: 'power1.out' });
}

function sceneTitle(id: string): string {
  if (id === 'DEMO') return 'Demo — engine exercise';
  if (id === 'QA') return 'Q&A board';
  return `Scene ${id}`;
}

void boot();
