// State-spine browser checks: every transition starts and ends on its declared
// states. Renders the from-state first, then seeks inside the same transition.

import {
  beatsFor,
  compareSnaps,
  ensureServer,
  fail,
  getBeats,
  openView,
  renderBeat,
  seek,
  snapshot,
  waitReady,
} from './lib';

const stop = await ensureServer();
const view = await openView(1920, 1080);
try {
  await waitReady(view);
  const beats = beatsFor(await getBeats(view));

  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i]!;
    const direct = await renderBeat(view, beat.label);
    if (i === 0) continue;

    const prev = beats[i - 1]!;
    const prevDirect = await renderBeat(view, prev.label);

    await seek(view, beat.begin + 0.0001);
    const first = await snapshot(view);
    const p1 = compareSnaps(prevDirect, first);
    if (p1.length) fail(`${beat.label}: first frame != render(${prev.label}):\n  ${p1.join('\n  ')}`);

    await seek(view, beat.end - 0.0001);
    const last = await snapshot(view);
    const p2 = compareSnaps(direct, last);
    if (p2.length) fail(`${beat.label}: last frame != render(${beat.label}):\n  ${p2.join('\n  ')}`);

    await seek(view, beat.end);
    const settled = await snapshot(view);
    const p3 = compareSnaps(direct, settled);
    if (p3.length) fail(`${beat.label}: settled frame != render(${beat.label}):\n  ${p3.join('\n  ')}`);
  }
  console.log(`states: ${beats.length} beats agree with render() on the ${process.env.BACKEND ?? 'webkit'} backend`);
} finally {
  view.close();
  stop();
}
