// S10 · The error (B, 35 s). Prose on screen: 0 words (all verbatim from results/ddlcheck_114904.txt).
//
// Beat plan
//   S10     Cut to the error: the camera glides to the S10 region, the S09 history is unmade,
//           the real error line is printed in full (three mono rows, ink).
//   S10.c1  Everything except `foreign key constraint fails` and `REFERENCES `t0`` drains to 20%.
//   S10.c2  Above it, MySQL's own description of the table prints (the `CONSTRAINT ... REFERENCES `t2``
//           line), drained except `REFERENCES `t2``. Columns line up with the error line.
//   S10.c3  The `t0` turns vermilion (bleed). Nothing else changes.
//
// Later: S11 rewinds to the three statements; `vote.*` stays carried.

import type { Beat, Scene, StageState } from '../engine/state';
import { ev, node } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S10', dx, dy);

const SIZE = 32;
const CH = SIZE * 0.6;
const X0 = 160;
const col = (c: number, y: number) => at(X0 + c * CH, y);

const ROWS = { schema: 330, l1: 560, l2: 620, l3: 680 };

// [id, evidence name, column, row y, key phrase?]
const ERROR_SEGS: [string, string, number, number, boolean][] = [
  ['err.l1', 'ddl.err.l1', 0, ROWS.l1, false],
  ['err.key', 'ddl.err.key', 0, ROWS.l2, true],
  ['err.l2', 'ddl.err.l2', 29, ROWS.l2, false],
  ['err.pre', 'ddl.err.pre', 0, ROWS.l3, false],
  ['err.ref', 'ddl.err.ref', 42, ROWS.l3, true],
  ['err.t0', 'ddl.err.t0', 54, ROWS.l3, true],
  ['err.tick', 'ddl.err.tick', 56, ROWS.l3, true],
  ['err.tail', 'ddl.err.tail', 58, ROWS.l3, false],
];
const SCHEMA_SEGS: [string, string, number, boolean][] = [
  ['sch.pre', 'ddl.sch.pre', 0, false],
  ['sch.key', 'ddl.sch.key', 42, true],
  ['sch.tail', 'ddl.sch.tail', 58, false],
];

const CARRIED = ['vote.query', 'vote.one'];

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

const glide = derive(
  'S10',
  (s) => {
    const a = place('S09', 0, 0);
    const b = place('S10', 0, 0);
    for (const id of Object.keys(s.nodes)) {
      if (CARRIED.includes(id)) {
        s.nodes[id]!.x += b.x - a.x;
        s.nodes[id]!.y += b.y - a.y;
      } else {
        delete s.nodes[id];
      }
    }
    s.camera = regionCamera('S10');
    for (const [id, name, c, y] of ERROR_SEGS) {
      s.nodes[id] = node({
        kind: 'mono',
        text: ev(name),
        ...col(c, y),
        size: SIZE,
        layer: 2,
        born: { by: 'printer', from: 'left' },
      });
    }
  },
  {
    cues: [{ order: ERROR_SEGS.map(([id]) => id), stagger: 0.35 }],
  },
);

const drain = derive('S10.c1', (s) => {
  for (const [id, , , , key] of ERROR_SEGS) {
    if (!key) s.nodes[id]!.ink = 0.2;
  }
});

const schema = derive(
  'S10.c2',
  (s) => {
    for (const [id, name, c, key] of SCHEMA_SEGS) {
      s.nodes[id] = node({
        kind: 'mono',
        text: ev(name),
        ...col(c, ROWS.schema),
        size: SIZE,
        ink: key ? 1 : 0.2,
        layer: 2,
        born: { by: 'printer', from: 'left' },
      });
    }
  },
  { cues: [{ order: SCHEMA_SEGS.map(([id]) => id), stagger: 0.4 }] },
);

const red = derive('S10.c3', (s) => {
  Object.assign(s.nodes['err.t0']!, { role: 'disagree', bleed: 1 });
  for (const [id] of [...ERROR_SEGS, ...SCHEMA_SEGS]) {
    s.nodes[id]!.dies = { by: 'unmake' };
  }
});

export const s10: Scene = {
  id: 'S10',
  speaker: 'B',
  filmDuration: 35,
  beats: [
    { ...glide, weight: 8 },
    { ...drain, weight: 8 },
    { ...schema, weight: 10 },
    { ...red, weight: 9 },
  ],
};
