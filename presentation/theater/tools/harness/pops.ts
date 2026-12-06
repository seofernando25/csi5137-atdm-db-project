// DOM pop detector over Bun.WebView: runs the page-side stepper (page/pops.js)
// forward and reverse. EXPECT_BAD=1 inverts the verdict for the M0 bad scene.

import { readFileSync } from 'node:fs';
import {
  ensureServer,
  fail,
  getBeats,
  openView,
  rangeFor,
  waitReady,
} from './lib';

const stop = await ensureServer();
const view = await openView(1920, 1080);
try {
  await waitReady(view);
  const range = rangeFor(await getBeats(view));
  const src = readFileSync(new URL('./page/pops.js', import.meta.url), 'utf8').replace(/;\s*$/, '');
  const expectBad = process.env.EXPECT_BAD === '1';

  for (const reverse of [false, true]) {
    const offenders = (await view.evaluate(
      `(${src})(${JSON.stringify({ ...range, reverse })})`,
    )) as string[];
    if (expectBad) {
      console.log((offenders.slice(0, 10) as string[]).join('\n'));
      if (offenders.length === 0) {
        fail(`${reverse ? 'reverse' : 'forward'}: bad scene was NOT caught`);
      }
    } else if (offenders.length > 0) {
      fail(`${reverse ? 'reverse' : 'forward'} offenders:\n  ${(offenders as string[]).join('\n  ')}`);
    }
  }
  console.log(
    expectBad
      ? 'pops: bad scene caught as expected'
      : `pops: 0 offenders in ${process.env.SCENES ?? 'all'} (forward + reverse)`,
  );
} finally {
  view.close();
  stop();
}
