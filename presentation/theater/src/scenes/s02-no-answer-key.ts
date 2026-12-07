// S02 · No answer key (A, 65 s). Prose on screen: "answer key" (2 words).
//
// Beat plan
//   S02     The camera glides down to the S02 region while the S01 label, query and `1`
//           ride with it (same screen position; they are carried, not re-made).
//   S02.c1  Click 1: the label is unmade; the query shrinks to the top-left corner; the
//           `1` is filed as a small tab in the margin rail (same ids, same objects).
//   S02.c2  Click 2: the exam page slides in as a Sheet. The Pen writes question "3"
//           and its ruled lines, the student's answer, and draws the empty answer-key
//           box with its label. The box stays empty.
//
// Later: `vote.one` stays filed until S15; `vote.query` stays in the corner until S03
// ends it (see S03). The exam sheet + question stay for S03 (second question appears).

import type { Beat, Scene, StageState } from '../engine/state';
import { node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S02', dx, dy);

function derive(
  label: string,
  fn: (s: StageState) => void,
  extra: Partial<Beat> = {},
): Beat {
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

/** Squiggle that reads as a handwritten line of text. */
const scrawl = (w: number): string => {
  let d = 'M0 0';
  for (let x = 0; x < w; x += 22) d += ` q 6 -9 11 0 t 11 0`;
  return d;
};

const glide = derive('S02', (s) => {
  s.camera = regionCamera('S02');
  for (const [id, [dx, dy]] of Object.entries({
    'vote.label': [90, 70],
    'vote.query': [170, 400],
    'vote.one': [170, 520],
  } as Record<string, [number, number]>)) {
    const n = s.nodes[id]!;
    Object.assign(n, at(dx, dy));
    delete n.born;
  }
}, {});

const file = derive('S02.c1', (s) => {
  s.nodes['vote.label']!.dies = { by: 'unmake' };
  Object.assign(s.nodes['vote.query']!, at(88, 36), { scale: 0.46 });
  Object.assign(s.nodes['vote.one']!, at(28, 18), { scale: 0.18 });
});

const exam = derive(
  'S02.c2',
  (s) => {
    delete s.nodes['vote.label'];
    s.nodes['exam.sheet'] = node({
      kind: 'sheet',
      ...at(380, 130),
      width: 1160,
      height: 860,
      born: { by: 'sheet', from: 'right' },
    });
    s.nodes['exam.q'] = node({
      kind: 'number',
      text: prose('3'),
      ...at(450, 190),
      size: 90,
      layer: 2,
      born: { by: 'pen' },
    });
    s.nodes['exam.line1'] = node({
      kind: 'stroke',
      path: scrawl(780),
      ...at(580, 250),
      size: 3,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['exam.line2'] = node({
      kind: 'stroke',
      path: scrawl(560),
      ...at(580, 320),
      size: 3,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['exam.answer'] = node({
      kind: 'number',
      text: prose('1'),
      ...at(480, 470),
      size: 110,
      layer: 2,
      born: { by: 'pen' },
    });
    s.nodes['exam.box'] = node({
      kind: 'stroke',
      path: 'M0 0 H520 V190 H0 Z',
      ...at(800, 600),
      size: 3,
      layer: 2,
      born: { by: 'pen', from: 'left' },
    });
    s.nodes['exam.key'] = node({
      kind: 'sans',
      text: prose('answer key'),
      ...at(830, 560),
      size: 26,
      role: 'graphite',
      layer: 2,
      born: { by: 'pen' },
    });
  },
  {
    cues: [
      {
        order: ['exam.sheet', 'exam.q', 'exam.line1', 'exam.line2', 'exam.answer', 'exam.box', 'exam.key'],
        stagger: 0.8,
      },
    ],
  },
);

export const s02: Scene = {
  id: 'S02',
  speaker: 'A',
  filmDuration: 65,
  beats: [
    { ...glide, weight: 3 },
    { ...file, weight: 3 },
    { ...exam, weight: 4 },
  ],
};

