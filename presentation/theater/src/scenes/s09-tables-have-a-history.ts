// S09 · Tables have a history (B, 35 s). Prose on screen: 0 words. Tag: `Song et al. · VLDB 2025`.
//
// Beat plan
//   S09  One beat, H1 completes. The camera travels sideways from folio A to folio B while
//        carrying the one-row table (tbl.*): it rides the camera, then lifts to the top-left
//        of the S09 region. Blank history cards unfold downward from beneath it and fan out
//        along a timeline whose steps are `CREATE`, `ALTER`, `RENAME`, `ADD FOREIGN KEY`.
//        The CODDTest pencil is put away; the paper tag becomes `Song et al. · VLDB 2025`.
//
// Carried: vote.query, vote.one, tbl.*. Later: S10 slides to the next region; the table
// persists or becomes the error's schema line.

import type { Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S09', dx, dy);
const CARRIED = ['vote.query', 'vote.one'];
const TABLE = ['tbl.frame', 'tbl.col', 'tbl.val', 'tbl.tag'];
const TABLE_AT: Record<string, [number, number]> = {
  'tbl.frame': [240, 150],
  'tbl.col': [300, 177],
  'tbl.val': [300, 262],
  'tbl.tag': [560, 222],
};
const STEPS = ['CREATE', 'ALTER', 'RENAME', 'ADD FOREIGN KEY'];

const history: Scene['beats'][number] = {
  label: 'S09',
  weight: 1,
  state: (prev) => {
    const s: StageState = structuredClone(prev);
    const a = place('S08', 0, 0);
    const b = place('S09', 0, 0);
    for (const id of CARRIED) {
      const n = s.nodes[id];
      if (n) {
        n.x += b.x - a.x;
        n.y += b.y - a.y;
      }
    }
    // The table rides the camera (same delta), then lifts to the top-left.
    for (const id of TABLE) {
      const [ox, oy] = TABLE_AT[id]!;
      Object.assign(s.nodes[id]!, at(ox, oy));
    }
    for (const id of Object.keys(s.nodes)) {
      if (!CARRIED.includes(id) && !TABLE.includes(id) && id !== 'tag.paper' && id !== 'icon.pencil') {
        delete s.nodes[id];
      }
    }
    delete s.nodes['icon.pencil'];
    delete s.nodes['tag.paper'];
    s.camera = regionCamera('S09');

    s.nodes['tag.ddl'] = node({
      kind: 'ghost',
      text: prose('Song et al. · VLDB 2025'),
      ...at(1380, 1010),
      size: 24,
      layer: 2,
      born: { by: 'printer', becomesFrom: 'tag.paper' },
    });
    STEPS.forEach((label, i) => {
      s.nodes[`card.${i}`] = node({
        kind: 'stroke',
        path: 'M0 0 H330 V150 H0 Z',
        ...at(200 + i * 400, 430),
        size: 3,
        role: 'graphite',
        layer: 1,
        born: { by: 'pen', from: 'top' },
      });
      s.nodes[`step.${i}`] = node({
        kind: 'mono',
        text: prose(label),
        ...at(222 + i * 400, 487),
        size: 29,
        layer: 2,
        born: { by: 'typist', from: 'left' },
      });
    });
    s.nodes['line.time'] = node({
      kind: 'stroke',
      path: 'M0 0 H1530 M165 -16 V16 M565 -16 V16 M965 -16 V16 M1365 -16 V16',
      ...at(200, 680),
      size: 3,
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    for (const [id, n] of Object.entries(s.nodes)) {
      if (!CARRIED.includes(id)) n.dies = { by: 'unmake' };
    }
    return s;
  },
  cues: [
    {
      order: ['card.0', 'card.1', 'card.2', 'card.3', 'line.time', 'step.0', 'step.1', 'step.2', 'step.3', 'tag.ddl'],
      stagger: 0.9,
    },
  ],
};

export const s09: Scene = {
  id: 'S09',
  speaker: 'B',
  filmDuration: 35,
  beats: [history],
};
