// S08 · CODDTest results (A, 20 s). Prose on screen: 5 words.
//
// Beat plan
//   S08  One beat. The camera glides down to the S08 region; S07's fork is unmade.
//        `45` is set large; the line `24 logic · 5 systems · 4 months` prints under it.
//        H1 STARTS HERE: the S07 one-row table (tbl.*) is not unmade. It persists and
//        glides to the centre of the S08 region, keeping its shape, ready for B.
//
// Carried: vote.query, vote.one, icon.pencil, tag.paper, tbl.* (the H1 table).
// Later: S09 carries tbl.* across to folio B while the camera travels sideways.

import type { Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S08', dx, dy);
const CARRIED = ['vote.query', 'vote.one', 'icon.pencil', 'tag.paper'];
const TABLE = ['tbl.frame', 'tbl.col', 'tbl.val', 'tbl.tag'];

// S07 offsets of the table pieces, and where they sit at the S08 centre.
const FROM_S07: Record<string, [number, number]> = {
  'tbl.frame': [240, 150],
  'tbl.col': [300, 177],
  'tbl.val': [300, 262],
  'tbl.tag': [560, 222],
};
const SHIFT = { dx: 590, dy: 450 };

const results: Scene['beats'][number] = {
  label: 'S08',
  weight: 1,
  state: (prev) => {
    const s: StageState = structuredClone(prev);
    const a = place('S07', 0, 0);
    const b = place('S08', 0, 0);
    for (const id of CARRIED) {
      const n = s.nodes[id];
      if (n) {
        n.x += b.x - a.x;
        n.y += b.y - a.y;
      }
    }
    for (const id of TABLE) {
      const [ox, oy] = FROM_S07[id]!;
      Object.assign(s.nodes[id]!, at(ox + SHIFT.dx, oy + SHIFT.dy));
    }
    for (const id of Object.keys(s.nodes)) {
      if (!CARRIED.includes(id) && !TABLE.includes(id)) delete s.nodes[id];
    }
    s.camera = regionCamera('S08');

    s.nodes['res.45'] = node({
      kind: 'number',
      text: prose('45'),
      ...at(770, 60),
      size: 300,
      layer: 2,
      born: { by: 'setter', from: 'top' },
    });
    s.nodes['res.line'] = node({
      kind: 'mono',
      text: prose('24 logic · 5 systems · 4 months'),
      ...at(540, 430),
      size: 44,
      layer: 2,
      born: { by: 'typist', from: 'left' },
    });
    // S09 is on another folio; the table (H1) is the only thing that travels with the camera.
    for (const id of ['res.45', 'res.line', 'icon.pencil']) s.nodes[id]!.dies = { by: 'unmake' };
    s.nodes['tag.paper']!.dies = { by: 'unmake', becomes: 'tag.ddl' };
    return s;
  },
  cues: [{ order: ['res.45', 'res.line'], stagger: 1.5 }],
};

export const s08: Scene = {
  id: 'S08',
  speaker: 'A',
  filmDuration: 20,
  beats: [results],
};
