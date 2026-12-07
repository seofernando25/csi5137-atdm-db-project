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
import { Narration } from './engine/narration';
import { buildWorld, render } from './engine/render';
import { Scrubber } from './engine/scrubber';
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

  const captions = new Captions(document.getElementById('captions') as HTMLElement);
  const narration = new Narration(show.audioSpans);
  const scrubber = new Scrubber({ viewport, show, controller, captions, narration });

  const chrome = new Chrome(
    document.getElementById('chrome') as HTMLElement,
    show.scenes.map((s) => ({ label: s.id, title: sceneTitle(s.id) })),
    (label) => controller.travelTo(label),
    () => controller.mode.toUpperCase(),
  );

  controller.onBeat = (beat) => {
    history.replaceState(null, '', `?mode=${controller.mode}#${beat.label}`);
  };
  controller.onMode = (mode) => {
    chrome.show('mode');
    if (!captions.userToggled) {
      captions.setEnabled(mode === 'film');
    }
    scrubber.syncControls();
  };
  controller.onPlayState = () => {
    scrubber.syncControls();
  };
  controller.onSeek = (t) => {
    narration.stop();
    captions.update(narration.spanFor(t), t);
    scrubber.paint(t);
  };

  gsap.ticker.add(() => {
    let t = show.tl.time();
    const audioMasterT = narration.sync(t, controller.isPlayingAudio);
    if (audioMasterT !== null && Math.abs(audioMasterT - t) > 0.04) {
      show.tl.time(audioMasterT, false);
      t = audioMasterT;
    }
    captions.update(narration.spanFor(t), t);
    scrubber.paint(t);
  });

  const url = readUrl();
  if (url.mode === 'present') {
    controller.setMode('present');
    if (url.label) {
      const beat = show.beats.find((b) => b.label === url.label);
      if (beat) {
        render(beat.state);
        show.tl.time(beat.end, true);
      }
    }
  } else {
    captions.setEnabled(true);
    if (url.label) {
      const beat = show.beats.find((b) => b.label === url.label);
      if (beat) controller.seekTo(beat.begin);
    }
    controller.playFilm();
  }

  installHooks(show, controller, Promise.resolve(), narration);
  bindInput({ controller, chrome, captions, narration, scrubber });
  new DragIslands(controller, stage);
  scrubber.syncControls();

  gsap.to(stage, { opacity: 1, duration: 0.6, ease: 'power1.out' });
}

function sceneTitle(id: string): string {
  if (id === 'DEMO') return 'Demo — engine exercise';
  if (id === 'QA') return 'Q&A board';
  return `Scene ${id}`;
}

void boot();
