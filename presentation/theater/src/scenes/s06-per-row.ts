// S06 · Per row (A, 25 s). Prose on screen: 0 words (marks only).
//
// Beat plan
//   S06  One beat. The camera glides down to the S06 region; S05's drawing is unmade and
//        its grey piece becomes the typed `c0 + c1 > 0`. Two grey row bars appear beneath
//        it, each gets its own result (`true`, `false`); then a small two-column lookup
//        table is drawn and drops into the gap of a fresh grey query bar.
//
// Carried: vote.query, vote.one, icon.pencil, tag.paper (re-placed at the same offsets).
// Later: S07 slides to the next region; everything but the carried set dies there.

import type { Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S06', dx, dy);

const bar = (path: string, dx: number, dy: number, born = 'left' as const) =>
  node({
    kind: 'stroke',
    path,
    ...at(dx, dy),
    size: 40,
    role: 'graphite',
    layer: 2,
    born: { by: 'pen', from: born },
  });

const perRow: Scene['beats'][number] = {
  label: 'S06',
  weight: 1,
  state: (prev) => {
    const s: StageState = structuredClone(prev);
    const a = place('S05', 0, 0);
    const b = place('S06', 0, 0);
    for (const id of ['vote.query', 'vote.one', 'icon.pencil', 'tag.paper']) {
      const n = s.nodes[id];
      if (n) {
        n.x += b.x - a.x;
        n.y += b.y - a.y;
      }
    }
    for (const id of Object.keys(s.nodes)) {
      if (id.startsWith('q.')) delete s.nodes[id];
    }
    s.camera = regionCamera('S06');

    s.nodes['row.expr'] = node({
      kind: 'mono',
      text: prose('c0 + c1 > 0'),
      ...at(200, 150),
      size: 64,
      layer: 2,
      born: { by: 'typist', from: 'left', becomesFrom: 'q.piece' },
    });
    s.nodes['tbl.r1'] = bar('M0 0 H520', 200, 380);
    s.nodes['tbl.r2'] = bar('M0 0 H520', 200, 470);
    s.nodes['res.r1'] = node({
      kind: 'mono',
      text: prose('true'),
      ...at(820, 360),
      size: 44,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
    s.nodes['res.r2'] = node({
      kind: 'mono',
      text: prose('false'),
      ...at(820, 450),
      size: 44,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
    s.nodes['gap.left'] = bar('M0 0 H500', 200, 820);
    s.nodes['gap.right'] = bar('M0 0 H660', 1060, 820);
    s.nodes['lk.box'] = node({
      kind: 'stroke',
      path: 'M0 0 H260 V150 H0 Z M0 75 H260',
      ...at(740, 745),
      size: 3,
      layer: 3,
      born: { by: 'pen', from: 'top' },
    });
    s.nodes['lk.t'] = node({
      kind: 'mono',
      text: prose('true'),
      ...at(770, 762),
      size: 40,
      layer: 3,
      born: { by: 'printer', from: 'top' },
    });
    s.nodes['lk.f'] = node({
      kind: 'mono',
      text: prose('false'),
      ...at(770, 837),
      size: 40,
      layer: 3,
      born: { by: 'printer', from: 'top' },
    });
    for (const [id, n] of Object.entries(s.nodes)) {
      if (!['vote.query', 'vote.one', 'icon.pencil', 'tag.paper'].includes(id)) n.dies = { by: 'unmake' };
    }
    return s;
  },
  cues: [
    {
      order: ['row.expr', 'tbl.r1', 'tbl.r2', 'res.r1', 'res.r2', 'gap.left', 'gap.right', 'lk.box', 'lk.t', 'lk.f'],
      stagger: 1.2,
    },
  ],
};

export const s06: Scene = {
  id: 'S06',
  speaker: 'A',
  filmDuration: 25,
  beats: [perRow],
};
