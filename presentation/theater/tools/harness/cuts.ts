// Pixel cut detector: consecutive 1/60 s screenshots at 960x540, compared with
// pixelmatch. Quick mode samples pairs every 0.25 s plus every pair within
// +/-0.5 s of a beat's begin and end. FULL=1 samples every pair. EXPECT_BAD=1 inverts.

import { mkdirSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import {
  beatsFor,
  ensureServer,
  fail,
  getBeats,
  openView,
  rangeFor,
  waitReady,
} from './lib';

const GLOBAL_LIMIT = 0.12;
const TILE_LIMIT = 0.6;
const TILE = 120;

function compare(a: Buffer, b: Buffer): { global: number; tile: number; diff: PNG } {
  const pa = PNG.sync.read(a);
  const pb = PNG.sync.read(b);
  const diff = new PNG({ width: pa.width, height: pa.height });
  const changed = pixelmatch(pa.data, pb.data, diff.data, pa.width, pa.height, {
    threshold: 0.1,
    includeAA: false,
  });
  let maxTile = 0;
  for (let ty = 0; ty < pa.height; ty += TILE) {
    for (let tx = 0; tx < pa.width; tx += TILE) {
      let hit = 0;
      let total = 0;
      for (let y = ty; y < Math.min(ty + TILE, pa.height); y++) {
        for (let x = tx; x < Math.min(tx + TILE, pa.width); x++) {
          const i = (y * pa.width + x) * 4;
          const d = Math.max(
            Math.abs(pa.data[i]! - pb.data[i]!),
            Math.abs(pa.data[i + 1]! - pb.data[i + 1]!),
            Math.abs(pa.data[i + 2]! - pb.data[i + 2]!),
          );
          if (d > 32) hit++;
          total++;
        }
      }
      maxTile = Math.max(maxTile, hit / total);
    }
  }
  return { global: changed / (pa.width * pa.height), tile: maxTile, diff };
}

const stop = await ensureServer();
const view = await openView(960, 540);
try {
  await waitReady(view);
  const beats = await getBeats(view);
  const range = rangeFor(beats);

  const pairStarts = new Set<number>();
  const add = (frame: number): void => {
    if (frame / 60 >= range.start - 1e-9 && (frame + 1) / 60 <= range.end + 1e-9) {
      pairStarts.add(frame);
    }
  };
  if (process.env.FULL === '1') {
    for (let f = Math.round(range.start * 60); f < Math.round(range.end * 60); f++) add(f);
  } else {
    for (let t = range.start; t < range.end; t += 0.25) add(Math.round(t * 60));
    for (const b of beatsFor(beats)) {
      for (let f = Math.round((b.begin - 0.5) * 60); f <= Math.round((b.begin + 0.5) * 60); f++) add(f);
      for (let f = Math.round((b.end - 0.5) * 60); f <= Math.round((b.end + 0.5) * 60); f++) add(f);
    }
  }

  const frames = [...pairStarts].sort((a, b) => a - b);
  const times = new Set<number>();
  for (const f of frames) {
    times.add(f);
    times.add(f + 1);
  }
  const sorted = [...times].sort((a, b) => a - b);
  const pairSet = new Set(frames);
  const expectBad = process.env.EXPECT_BAD === '1';

  let prev: { frame: number; buf: Buffer } | null = null;
  let maxGlobal = 0;
  let maxTile = 0;
  const failures: string[] = [];

  for (const frame of sorted) {
    await view.evaluate(`window.__theater.seek(${frame} / 60)`);
    const shot = await view.screenshot({ encoding: 'buffer' });
    const buf = Buffer.from(shot as Buffer);
    if (prev && prev.frame + 1 === frame && pairSet.has(prev.frame)) {
      const { global, tile, diff } = compare(prev.buf, buf);
      maxGlobal = Math.max(maxGlobal, global);
      maxTile = Math.max(maxTile, tile);
      if (global > GLOBAL_LIMIT || tile > TILE_LIMIT) {
        failures.push(
          `frame ${frame} (${(frame / 60).toFixed(2)}s): global ${(global * 100).toFixed(1)}%, tile ${(tile * 100).toFixed(0)}%`,
        );
        if (!expectBad) {
          mkdirSync('test-results/cuts', { recursive: true });
          writeFileSync(`test-results/cuts/${frame}-a.png`, prev.buf);
          writeFileSync(`test-results/cuts/${frame}-b.png`, buf);
          writeFileSync(`test-results/cuts/${frame}-diff.png`, PNG.sync.write(diff));
        }
      }
    }
    prev = { frame, buf };
  }

  console.log(
    `cuts: ${failures.length} in ${process.env.SCENES ?? 'all'} (pairs: ${frames.length}, ` +
      `max global ${(maxGlobal * 100).toFixed(1)}%, max tile ${(maxTile * 100).toFixed(0)}%)`,
  );
  if (expectBad) {
    console.log(failures.slice(0, 10).join('\n'));
    if (failures.length === 0) fail('cuts: bad scene was NOT caught');
  } else if (failures.length > 0) {
    fail(failures.join('\n'));
  }
} finally {
  view.close();
  stop();
}
