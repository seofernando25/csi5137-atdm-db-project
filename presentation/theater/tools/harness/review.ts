// Beat screenshots for the human review checklist (theater-verify §7).

import { mkdirSync } from 'node:fs';
import { beatsFor, ensureServer, getBeats, openView, waitReady } from './lib';

const stop = await ensureServer();
const view = await openView(1920, 1080);
try {
  await waitReady(view);
  const beats = beatsFor(await getBeats(view));
  mkdirSync('review', { recursive: true });

  const scenes = [...new Set(beats.map((b) => b.scene))];
  for (const scene of scenes) {
    const own = beats.filter((b) => b.scene === scene);
    for (const beat of own) {
      await view.evaluate(`window.__theater.seek(${beat.end})`);
      await Bun.write(`review/${beat.label}.png`, await view.screenshot({ encoding: 'blob' }));
    }
    const last = own[own.length - 1];
    if (last) {
      await view.evaluate(`window.__theater.seek(${last.holdEnd})`);
      await Bun.write(`review/${scene}-end.png`, await view.screenshot({ encoding: 'blob' }));
    }
  }
  console.log(`review: ${beats.length} beats -> review/`);
} finally {
  view.close();
  stop();
}
