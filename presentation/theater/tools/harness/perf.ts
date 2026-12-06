// Frame-time budget at 1920x1080 and the offline check (no request leaves the
// page's own origin, read from the resource timing buffer). One retry, since
// headless timing is noisy; two failures in a row is real.

import { ensureServer, fail, getBeats, openView, rangeFor, waitReady } from './lib';

// The headless host caps requestAnimationFrame at 30 Hz (measured on webkit and
// chrome, DECISIONS.md), so wall-clock frame deltas can't show a 60 fps budget.
// Instead measure the main-thread cost of producing a frame: seek + forced
// style/layout, per 1/60 s step across the whole range.
async function attempt(): Promise<{ p95: number; max: number; frames: number }> {
  const stop = await ensureServer();
  const view = await openView(1920, 1080);
  try {
    await waitReady(view);
    const range = rangeFor(await getBeats(view));
    const costs = (await view.evaluate(
      `((range) => {
        const th = window.__theater;
        const out = [];
        for (let f = Math.round(range.start * 60); f < Math.round(range.end * 60); f++) {
          const t0 = performance.now();
          th.seek(f / 60);
          void document.body.offsetHeight;
          out.push(performance.now() - t0);
        }
        return out;
      })(${JSON.stringify(range)})`,
    )) as number[];
    const warm = [...costs].slice(30).sort((a, b) => a - b);
    return {
      p95: warm[Math.floor(warm.length * 0.95)] ?? 0,
      max: warm[warm.length - 1] ?? 0,
      frames: warm.length,
    };
  } finally {
    view.close();
    stop();
  }
}

async function offlineCheck(): Promise<string[]> {
  const stop = await ensureServer();
  const view = await openView(1920, 1080);
  try {
    await waitReady(view);
    return (await view.evaluate(
      `(() => {
        const origin = location.origin;
        const urls = performance.getEntriesByType('resource').map((r) => r.name);
        urls.push(location.href);
        return urls.filter((u) => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:'));
      })()`,
    )) as string[];
  } finally {
    view.close();
    stop();
  }
}

let first: { p95: number; max: number; frames: number } | undefined;
try {
  first = await attempt();
  if (first.p95 >= 8 || first.max >= 25) throw new Error('over budget');
} catch {
  console.log('perf: first attempt failed or noisy, retrying once');
  first = await attempt();
}
console.log(`perf: frame cost p95 ${first.p95.toFixed(1)}ms max ${first.max.toFixed(1)}ms frames ${first.frames}`);
if (first.p95 >= 8 || first.max >= 25) fail('perf: over budget twice in a row');

const external = await offlineCheck();
if (external.length > 0) fail(`perf: non-local requests:\n  ${external.join('\n  ')}`);
console.log('perf: offline check clean');
