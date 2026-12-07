// S01 · The vote (A, 55 s). No prose on stage. No clicks in the script.
//
// Beat plan
//   S01   One beat, built from blank paper (engine: the first beat starts empty).
//         Printer sets `MySQL 8.0.32` small top-left; Typist types the query
//         mid-stage; Printer sets the large `1`. Hold: the `1` stays.
//
// Persistence: `vote.one` is the S01 `1`. S02 files it into the margin rail and S15
// brings the same object back. `vote.label` and `vote.query` leave in S02.
// Camera: regionCamera('S01'), never moves in this scene.

import type { Beat, Scene } from '../engine/state';
import { ev, node } from '../engine/state';
import { place, regionCamera } from '../engine/world';

const at = (dx: number, dy: number) => place('S01', dx, dy);

const vote: Beat = {
  label: 'S01',
  state: (prev) => {
    const s = structuredClone(prev);
    s.camera = regionCamera('S01');
    s.nodes['vote.label'] = node({
      kind: 'mono',
      text: ev('mysql.label'),
      ...at(90, 70),
      size: 26,
      role: 'graphite',
      born: { by: 'printer', from: 'left' },
    });
    s.nodes['vote.query'] = node({
      kind: 'mono',
      text: ev('radar.query'),
      ...at(170, 400),
      size: 34,
      born: { by: 'typist', from: 'left' },
    });
    s.nodes['vote.one'] = node({
      kind: 'mono',
      text: ev('radar.one'),
      ...at(170, 520),
      size: 300,
      born: { by: 'printer', from: 'left' },
    });
    return s;
  },
  cues: [{ order: ['vote.label', 'vote.query', 'vote.one'], stagger: 2.2 }],
};

export const s01: Scene = {
  id: 'S01',
  speaker: 'A',
  filmDuration: 55,
  beats: [vote],
};
