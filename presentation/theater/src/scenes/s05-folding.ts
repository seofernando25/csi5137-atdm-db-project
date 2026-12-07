// S05 · Folding (A, 45 s). Prose on screen: 0 words. Tag: `Zhang & Rigger · SIGMOD 2025`.
//
// Beat plan
//   S05     The camera glides down to the S05 region. The slot row is unmade; the pencil
//           stays and moves to the top-right corner as the CODDTest token; the Docker note
//           becomes the paper tag (bottom-right); `60 × 60 × 24` is printed large.
//   S05.c1  Click 1: the product morphs, glyph by glyph, into `86400`.
//   S05.c2  Click 2: the number is unmade; the query is drawn as a grey bar with a gap;
//           the boxed piece hovers above it, an arrow runs down to the gap, and the value
//           `1` (blue) drops into the gap.
//
// Later: S06 pushes into the boxed piece; the bar, the box and the blue value persist.

import type { Beat, Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S05', dx, dy);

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
  'S05',
  (s) => {
    const a = place('S04', 0, 0);
    const b = place('S05', 0, 0);
    for (const [id, n] of Object.entries(s.nodes)) {
      if (id.startsWith('vote.')) {
        n.x += b.x - a.x;
        n.y += b.y - a.y;
      }
    }
    for (const id of Object.keys(s.nodes)) {
      if (id.startsWith('slot.') || id === 'mark.cross' || (id.startsWith('icon.') && id !== 'icon.pencil')) {
        delete s.nodes[id];
      }
    }
    delete s.nodes['note.docker'];
    s.camera = regionCamera('S05');
    Object.assign(s.nodes['icon.pencil']!, at(1760, 60), { scale: 0.6 });
    s.nodes['tag.paper'] = node({
      kind: 'ghost',
      text: prose('Zhang & Rigger · SIGMOD 2025'),
      ...at(1380, 1010),
      size: 24,
      layer: 2,
      born: { by: 'printer', becomesFrom: 'note.docker' },
    });
    s.nodes['fold.expr'] = node({
      kind: 'mono',
      text: prose('60 × 60 × 24'),
      ...at(380, 420),
      size: 150,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
  },
);

const fold = derive(
  'S05.c1',
  (s) => {
    s.nodes['fold.expr']!.text = prose('86400');
    s.nodes['fold.expr']!.x += 315; // 12 glyphs -> 5 at 90px: holds the centre
    s.nodes['fold.expr']!.dies = { by: 'unmake' };
  },
  { morph: ['fold.expr'] },
);

const query = derive(
  'S05.c2',
  (s) => {
    delete s.nodes['fold.expr'];
    s.nodes['q.left'] = node({
      kind: 'stroke',
      path: 'M0 0 H560',
      ...at(200, 640),
      size: 40,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['q.right'] = node({
      kind: 'stroke',
      path: 'M0 0 H660',
      ...at(1060, 640),
      size: 40,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['q.piece'] = node({
      kind: 'stroke',
      path: 'M0 0 H300',
      ...at(760, 420),
      size: 40,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['q.box'] = node({
      kind: 'stroke',
      path: 'M0 0 H360 V92 H0 Z',
      ...at(730, 374),
      size: 3,
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['q.arrow'] = node({
      kind: 'stroke',
      path: 'M0 0 V60 M-14 40 L0 62 L14 40',
      ...at(910, 490),
      size: 3,
      layer: 2,
      born: { by: 'pen', from: 'top' },
    });
    s.nodes['q.value'] = node({
      kind: 'number',
      text: prose('1'),
      ...at(890, 600),
      size: 80,
      role: 'comparator',
      layer: 3,
      born: { by: 'setter', from: 'top' },
    });
    querySetDies(s);
  },
  {
    cues: [{ order: ['q.left', 'q.right', 'q.piece', 'q.box', 'q.arrow', 'q.value'], stagger: 0.7 }],
  },
);

// Everything drawn in c2 is unmade by S06; the grey piece becomes the typed expression.
const querySetDies = (s: StageState): void => {
  for (const id of ['q.left', 'q.right', 'q.box', 'q.arrow', 'q.value']) {
    s.nodes[id]!.dies = { by: 'unmake' };
  }
  s.nodes['q.piece']!.dies = { by: 'unmake', becomes: 'row.expr' };
};

export const s05: Scene = {
  id: 'S05',
  speaker: 'A',
  filmDuration: 45,
  beats: [
    { ...glide, weight: 4 },
    { ...fold, weight: 4 },
    { ...query, weight: 7 },
  ],
};
