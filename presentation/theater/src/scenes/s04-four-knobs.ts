// S04 · Four knobs (A, 40 s). Prose on screen: "rebuilt in Docker · MySQL 8.0.32".
//
// Beat plan
//   S04     The camera glides down to the S04 region. The exam page leaves (sheet carried
//           left, its pieces unmade); four empty slot frames are drawn in a row; the red
//           cross from S03 shrinks into the first slot's corner (same object).
//   S04.c1  Click 1: a pencil is drawn in slot 1.
//   S04.c2  Click 2: a crane is drawn in slot 2.
//   S04.c3  Click 3: an index tab is drawn in slot 3.
//   S04.c4  Click 4: a clock is drawn in slot 4.
//   S04.c5  Click 5: `rebuilt in Docker · MySQL 8.0.32` is printed small, bottom-right.
//
// Later: the four slots and icons persist (S05 begins from the pencil, "token match").

import type { Beat, Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S04', dx, dy);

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

const SLOT_X = [275, 645, 1015, 1385];
const SLOT_Y = 380;
const SLOT = 260;

const ICONS: [string, string][] = [
  ['pencil', 'M10 110 L20 80 L85 15 L105 35 L40 100 Z M70 30 L90 50 M20 80 L40 100'],
  ['crane', 'M20 110 H70 M45 110 V20 M10 30 H110 M45 20 L110 30 M95 30 V70 M90 70 H100 V85 H90 Z'],
  ['tab', 'M10 105 V30 H50 L60 15 H110 V105 Z'],
  ['clock', 'M110 60 A50 50 0 1 1 10 60 A50 50 0 1 1 110 60 M60 30 V60 L85 75'],
];

const slots = derive(
  'S04',
  (s) => {
    const a = place('S03', 0, 0);
    const b = place('S04', 0, 0);
    for (const [id, n] of Object.entries(s.nodes)) {
      if (id === 'mark.cross' || id.startsWith('vote.')) {
        n.x += b.x - a.x;
        n.y += b.y - a.y;
      }
    }
    for (const id of Object.keys(s.nodes)) if (id.startsWith('exam.')) delete s.nodes[id];
    s.camera = regionCamera('S04');
    SLOT_X.forEach((x, i) => {
      s.nodes[`slot.${i + 1}`] = node({
        kind: 'stroke',
        path: `M0 0 H${SLOT} V${SLOT} H0 Z`,
        ...at(x, SLOT_Y),
        size: 3,
        role: 'graphite',
        layer: 2,
        born: { by: 'pen', from: 'left' },
      });
    });
    Object.assign(s.nodes['mark.cross']!, at(SLOT_X[0]! + SLOT - 50, SLOT_Y + 14), { scale: 0.4 });
  },
  { cues: [{ order: ['slot.1', 'slot.2', 'slot.3', 'slot.4'], stagger: 0.5 }] },
);

const icon = (i: number): Beat =>
  derive(`S04.c${i + 1}`, (s) => {
    const [name, path] = ICONS[i]!;
    s.nodes[`icon.${name}`] = node({
      kind: 'icon',
      path,
      ...at(SLOT_X[i]! + 46, SLOT_Y + 46),
      scale: 1.4,
      size: 3,
      layer: 3,
      born: { by: 'pen', from: 'left' },
    });
  });

const docker = derive('S04.c5', (s) => {
  s.nodes['note.docker'] = node({
    kind: 'ghost',
    text: prose('rebuilt in Docker · MySQL 8.0.32'),
    ...at(1330, 1010),
    size: 24,
    layer: 2,
    born: { by: 'printer', from: 'right' },
  });
  // Declared for S05: the row clears (pencil stays as the CODDTest token), the note
  // becomes the paper tag.
  for (const id of Object.keys(s.nodes)) {
    if (id.startsWith('slot.') || (id.startsWith('icon.') && id !== 'icon.pencil') || id === 'mark.cross') {
      s.nodes[id]!.dies = { by: 'unmake' };
    }
  }
  s.nodes['note.docker']!.dies = { by: 'unmake', becomes: 'tag.paper' };
});

export const s04: Scene = {
  id: 'S04',
  speaker: 'A',
  filmDuration: 40,
  beats: [
    { ...slots, weight: 4 },
    { ...icon(0), weight: 3 },
    { ...icon(1), weight: 3 },
    { ...icon(2), weight: 3 },
    { ...icon(3), weight: 3 },
    { ...docker, weight: 3 },
  ],
};
