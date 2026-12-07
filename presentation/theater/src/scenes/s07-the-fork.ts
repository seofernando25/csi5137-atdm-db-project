// S07 · The fork (A, 50 s). Prose on screen: 3 words (`identical · 133 chars`).
//
// Beat plan
//   S07     Camera glides down to the S07 region; S06's drawing is unmade. Carried:
//           vote.query, vote.one, icon.pencil, tag.paper.
//   S07.c1  Click 1: a one-row table, column `c0`, value `1`, and the tag `BOOL · true`.
//   S07.c2  Click 2: a long grey bar with the label above it; at its end it forks.
//           Ink branch on top (`IN (SELECT MIN(t0.c0) FROM t0)`), blue branch below (`IN (1)`).
//   S07.c3  Click 3: results print. Top: an empty bracket in vermilion. Bottom: blue `1`.
//
// Later: S08 slides to the next region; everything but the carried set dies there.
// Display forms follow the screenplay: `t0)` for the file's `t0 )`, `IN (1)` for `IN ((1))`.

import type { Beat, Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S07', dx, dy);
const CARRIED = ['vote.query', 'vote.one', 'icon.pencil', 'tag.paper'];
// The one-row table is H1's object: it survives S07 and glides to the centre in S08.
const HANDOFF = ['tbl.frame', 'tbl.col', 'tbl.val', 'tbl.tag'];

function derive(label: string, fn: (s: StageState) => void, extra: Partial<Beat> = {}): Beat {
  return {
    label,
    state: (prev) => {
      const s = structuredClone(prev);
      fn(s);
      return s;
    },
    ...extra,
  };
}

const glide = derive('S07', (s) => {
  const a = place('S06', 0, 0);
  const b = place('S07', 0, 0);
  for (const id of CARRIED) {
    const n = s.nodes[id];
    if (n) {
      n.x += b.x - a.x;
      n.y += b.y - a.y;
    }
  }
  for (const id of Object.keys(s.nodes)) {
    if (!CARRIED.includes(id)) delete s.nodes[id];
  }
  s.camera = regionCamera('S07');
});

const table = derive(
  'S07.c1',
  (s) => {
    s.nodes['tbl.frame'] = node({
      kind: 'stroke',
      path: 'M0 0 H260 V170 H0 Z M0 85 H260',
      ...at(240, 150),
      size: 3,
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['tbl.col'] = node({
      kind: 'mono',
      text: prose('c0'),
      ...at(300, 177),
      size: 44,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
    s.nodes['tbl.val'] = node({
      kind: 'mono',
      text: prose('1'),
      ...at(300, 262),
      size: 44,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
    s.nodes['tbl.tag'] = node({
      kind: 'ghost',
      text: prose('BOOL · true'),
      ...at(560, 222),
      size: 32,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
  },
  { cues: [{ order: ['tbl.frame', 'tbl.col', 'tbl.val', 'tbl.tag'], stagger: 0.6 }] },
);

const fork = derive(
  'S07.c2',
  (s) => {
    s.nodes['bar.main'] = node({
      kind: 'stroke',
      path: 'M0 0 H700',
      ...at(160, 480),
      size: 40,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['bar.label'] = node({
      kind: 'ghost',
      text: prose('identical · 133 chars'),
      ...at(160, 424),
      size: 28,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
    s.nodes['fork.top'] = node({
      kind: 'stroke',
      path: 'M0 0 C60 0 60 -80 140 -80 H160',
      ...at(860, 480),
      size: 3,
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['fork.bot'] = node({
      kind: 'stroke',
      path: 'M0 0 C60 0 60 80 140 80 H160',
      ...at(860, 480),
      size: 3,
      role: 'comparator',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['q.orig'] = node({
      kind: 'mono',
      text: prose('IN (SELECT MIN(t0.c0) FROM t0)'),
      ...at(1030, 380),
      size: 36,
      layer: 2,
      born: { by: 'typist', from: 'left' },
    });
    s.nodes['q.fold'] = node({
      kind: 'mono',
      text: prose('IN (1)'),
      ...at(1030, 542),
      size: 36,
      role: 'comparator',
      layer: 2,
      born: { by: 'typist', from: 'left' },
    });
  },
  { cues: [{ order: ['bar.main', 'bar.label', 'fork.top', 'fork.bot', 'q.orig', 'q.fold'], stagger: 0.8 }] },
);

const results = derive(
  'S07.c3',
  (s) => {
    s.nodes['res.empty'] = node({
      kind: 'stroke',
      path: 'M20 0 H0 V70 H20 M140 0 H160 V70 H140',
      ...at(1030, 440),
      size: 4,
      role: 'disagree',
      layer: 3,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['res.one'] = node({
      kind: 'number',
      text: prose('1'),
      ...at(1030, 610),
      size: 64,
      role: 'comparator',
      layer: 3,
      born: { by: 'setter', from: 'top' },
    });
    // S08 starts clean: everything drawn here is unmade by then, except the carried set and the H1 table.
    for (const [id, n] of Object.entries(s.nodes)) {
      if (!CARRIED.includes(id) && !HANDOFF.includes(id)) n.dies = { by: 'unmake' };
    }
  },
  { cues: [{ order: ['res.empty', 'res.one'], stagger: 1.0 }] },
);

export const s07: Scene = {
  id: 'S07',
  speaker: 'A',
  filmDuration: 50,
  beats: [
    { ...glide, weight: 6 },
    { ...table, weight: 12 },
    { ...fork, weight: 16 },
    { ...results, weight: 16 },
  ],
};
