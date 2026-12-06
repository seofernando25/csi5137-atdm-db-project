// S03 · Ask twice (A, 60 s). Prose on screen: title (3 words) + three first names.
//
// Beat plan
//   S03     The camera glides down to the S03 region; the exam, query and filed `1`
//           ride with it (carried). The empty answer-key box and its label are marked
//           to be unmade.
//   S03.c1  Click 1: box and label are unmade; question 7 is written below question 3
//           (reworded: shorter lines), with the student's answer `0`.
//   S03.c2  Click 2: a vermilion cross is drawn between the two answers.
//   S03.c3  Click 3 (5 s): the camera travels right to empty paper; the title is
//           printed there, with the three first names. The exam stays where it was.
//   S03.c4  Click 4: the title is unmade while the camera travels back to the exam.
//
// Casting is pending (00_STATE.md): the names are the speaker letters A, B, C until
// first names exist; the course is not in the screenplay, so it is left out (see
// STATE.md, Questions). The cross is what S04 shrinks into the first slot.

import type { Beat, Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S03', dx, dy);
const TITLE_X = 2360; // offset into empty paper right of folio A (world x 2360..)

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

const scrawl = (w: number): string => {
  let d = 'M0 0';
  for (let x = 0; x < w; x += 22) d += ' q 6 -9 11 0 t 11 0';
  return d;
};

const glide = derive('S03', (s) => {
  const a = place('S02', 0, 0);
  const b = place('S03', 0, 0);
  for (const n of Object.values(s.nodes)) {
    n.x += b.x - a.x;
    n.y += b.y - a.y;
  }
  s.camera = regionCamera('S03');
  s.nodes['exam.box']!.dies = { by: 'unmake' };
  s.nodes['exam.key']!.dies = { by: 'unmake' };
});

const second = derive(
  'S03.c1',
  (s) => {
    delete s.nodes['exam.box'];
    delete s.nodes['exam.key'];
    s.nodes['exam.q7'] = node({
      kind: 'number',
      text: prose('7'),
      ...at(450, 620),
      size: 90,
      layer: 2,
      born: { by: 'pen' },
    });
    s.nodes['exam.q7line1'] = node({
      kind: 'stroke',
      path: scrawl(640),
      ...at(580, 680),
      size: 3,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['exam.q7line2'] = node({
      kind: 'stroke',
      path: scrawl(420),
      ...at(580, 750),
      size: 3,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['exam.answer0'] = node({
      kind: 'number',
      text: prose('0'),
      ...at(480, 810),
      size: 110,
      layer: 2,
      born: { by: 'pen' },
    });
  },
  {
    cues: [{ order: ['exam.q7', 'exam.q7line1', 'exam.q7line2', 'exam.answer0'], stagger: 0.8 }],
  },
);

const mark = derive('S03.c2', (s) => {
  s.nodes['mark.cross'] = node({
    kind: 'stroke',
    path: 'M0 0 L90 90 M90 0 L0 90',
    ...at(560, 555),
    size: 9,
    role: 'disagree',
    layer: 3,
    born: { by: 'pen', from: 'left' },
  });
});

const title = derive(
  'S03.c3',
  (s) => {
    s.camera = { x: place('S03', TITLE_X + 640, 0).x, y: regionCamera('S03').y, scale: 1, tilt: 0 };
    s.nodes['title.main'] = node({
      kind: 'serif',
      text: prose('Should Not Matter'),
      ...at(TITLE_X, 360),
      size: 150,
      layer: 2,
      born: { by: 'printer', from: 'left' },
    });
    const names: [string, string, number][] = [
      ['title.a', 'A', 0],
      ['title.b', 'B', 380],
      ['title.c', 'C', 760],
    ];
    for (const [id, who, dx] of names) {
      s.nodes[id] = node({
        kind: 'sans',
        text: prose(who),
        ...at(TITLE_X + 250 + dx, 640),
        size: 36,
        role: 'graphite',
        layer: 2,
        born: { by: 'printer', from: 'left' },
      });
    }
    for (const id of ['title.main', 'title.a', 'title.b', 'title.c']) s.nodes[id]!.dies = { by: 'unmake' };
  },
  { cues: [{ order: ['title.main', 'title.a', 'title.b', 'title.c'], stagger: 0.7 }] },
);

const back = derive('S03.c4', (s) => {
  for (const id of ['title.main', 'title.a', 'title.b', 'title.c']) delete s.nodes[id];
  s.camera = regionCamera('S03');
  // The exam page leaves in S04; its pieces are declared here (last state), and the
  // red cross stays: it is what shrinks into the first slot.
  for (const [id, n] of Object.entries(s.nodes)) {
    if (id.startsWith('exam.')) n.dies = id === 'exam.sheet' ? { by: 'carry', to: 'left' } : { by: 'unmake' };
  }
});

export const s03: Scene = {
  id: 'S03',
  speaker: 'A',
  filmDuration: 60,
  beats: [
    { ...glide, weight: 3 },
    { ...second, weight: 6 },
    { ...mark, weight: 4 },
    { ...title, weight: 5 },
    { ...back, weight: 5 },
  ],
};
