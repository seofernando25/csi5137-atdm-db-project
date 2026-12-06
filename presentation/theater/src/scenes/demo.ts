// M0 DEMO SCENE (throwaway; deleted in M1). Exercises every entrance and exit
// type on the real engine so the harness has something honest to verify.
//
// Beat plan
//   D01      start: title (serif/pen), rule (stroke/pen), keeper (printer, from left),
//            taker (printer, from right). Camera on the DEMO region.
//   D01.c1   + typed (typist, from top), counter (setter number, from top); camera push.
//   D01.c2   + card (sheet, from right), tick (icon/pen, from bottom), speckle (dots,
//            from left), old-note (ghost prose, from left). Prose@c2: Should Not Matter.
//   D01.c3   title turns disagree (red bleed); + blue (sans comparator, sheet from right);
//            keeper persists (moves, scales); flourish wiggles the speckle;
//            taker and card declare their exit. Prose@c3: Should Not Matter, answer key, schematic.
//   D01.c4   taker unmade, card carried left; old-note declares becomes; + fold (crease).
//   D01.c5   old-note becomes new-mark; keeper drains to 20%; camera tilts.
//   D01.c6   typed carried bottom, fold unmade, counter moves; camera back, tilt 0;
//            every survivor declares its exit.
//   D01.c7   end: the stage empties (unmake / carry left/right).
//
// Entrances covered: printer (left/right/top), typist, pen (stroke/icon/ghost/dots),
// setter, sheet (slide right, unfold crease), becomesFrom.
// Exits covered: unmake, carry left/right/bottom, becomes.

import gsap from 'gsap';
import { renderNode } from '../engine/render';
import type { Beat, Death, Node, StageState } from '../engine/state';
import { ev, node, prose } from '../engine/state';
import { place, regionCamera } from '../engine/world';

interface Ctx {
  scene: string;
  beat: string;
  region: { x: number; y: number; w: number; h: number };
}

function beat(
  label: string,
  fn: (s: StageState, ctx: Ctx) => void,
  extra: Partial<Beat> = {},
): Beat {
  return {
    label,
    state: (prev, ctx) => {
      const s = structuredClone(prev);
      fn(s, ctx);
      return s;
    },
    ...extra,
  };
}

function add(s: StageState, id: string, n: Node): void {
  s.nodes[id] = n;
}

/** Declare that this state is the last appearance of the id. */
function mark(s: StageState, id: string, death: Death): void {
  const n = s.nodes[id];
  if (!n) throw new Error(`demo: cannot mark missing node ${id}`);
  n.dies = death;
}

/** Remove an id whose exit was declared in the previous state. */
function kill(s: StageState, id: string): void {
  if (!s.nodes[id]?.dies) throw new Error(`demo: killing ${id} without a declared exit`);
  delete s.nodes[id];
}

const at = (dx: number, dy: number) => place('DEMO', dx, dy);

export const demoScene = {
  id: 'DEMO',
  speaker: 'A' as const,
  filmDuration: 34,
  beats: [
    beat('DEMO', (s) => {
      s.camera = regionCamera('DEMO');
      add(
        s,
        'title',
        node({
          kind: 'serif',
          text: prose('Should Not Matter'),
          ...at(260, 200),
          size: 120,
          born: { by: 'pen', from: 'left' },
        }),
      );
      add(
        s,
        'rule',
        node({
          kind: 'stroke',
          path: 'M0 0 L620 0',
          ...at(260, 360),
          size: 2,
          role: 'graphite',
          born: { by: 'pen', from: 'left' },
        }),
      );
      add(
        s,
        'keeper',
        node({
          kind: 'mono',
          text: ev('radar.version'),
          ...at(260, 460),
          size: 40,
          born: { by: 'printer', from: 'left' },
        }),
      );
      add(
        s,
        'taker',
        node({
          kind: 'mono',
          text: ev('radar.indexed'),
          ...at(260, 540),
          size: 40,
          born: { by: 'printer', from: 'right' },
        }),
      );
    }),
    beat('DEMO.c1', (s) => {
      add(
        s,
        'typed',
        node({
          kind: 'mono',
          text: ev('radar.raw'),
          ...at(260, 620),
          size: 40,
          born: { by: 'typist', from: 'top' },
        }),
      );
      add(
        s,
        'counter',
        node({
          kind: 'number',
          text: prose('1'),
          ...at(900, 460),
          size: 140,
          born: { by: 'setter', from: 'top' },
        }),
      );
      s.camera = { ...s.camera, scale: 1.12 };
    }),
    beat(
      'DEMO.c2',
      (s) => {
        add(
          s,
          'card',
          node({
            kind: 'sheet',
            ...at(1000, 620),
            width: 380,
            height: 220,
            born: { by: 'sheet', from: 'right' },
          }),
        );
        add(
          s,
          'tick',
          node({
            kind: 'icon',
            path: 'M0 0 L24 30 L70 -40',
            ...at(1100, 700),
            size: 3,
            born: { by: 'pen', from: 'bottom' },
          }),
        );
        add(
          s,
          'speckle',
          node({
            kind: 'dots',
            ...at(1480, 700),
            width: 220,
            height: 120,
            dots: 30,
            born: { by: 'pen', from: 'left' },
          }),
        );
        add(
          s,
          'old-note',
          node({
            kind: 'ghost',
            text: prose('answer key'),
            ...at(1480, 880),
            size: 34,
            born: { by: 'pen', from: 'left' },
          }),
        );
      },
      { cues: [{ order: ['card', 'tick', 'speckle', 'old-note'], stagger: 0.12 }] },
    ),
    beat(
      'DEMO.c3',
      (s) => {
        s.nodes['title']!.role = 'disagree';
        add(
          s,
          'blue',
          node({
            kind: 'sans',
            text: prose('schematic'),
            ...at(1000, 340),
            size: 34,
            role: 'comparator',
            born: { by: 'sheet', from: 'right' },
          }),
        );
        const keeper = s.nodes['keeper']!;
        keeper.x += 120;
        keeper.scale = 1.25;
        mark(s, 'taker', { by: 'unmake' });
        mark(s, 'card', { by: 'carry', to: 'left' });
      },
      {
        flourish: (_from, to) => {
          const target = to.nodes['speckle'];
          if (!target) return undefined;
          const tl = gsap.timeline();
          const proxy = { r: 0 };
          tl.to(proxy, {
            r: 9,
            duration: 0.18,
            yoyo: true,
            repeat: 1,
            ease: 'sine.inOut',
            onUpdate: () =>
              renderNode('speckle', { ...target, rot: (target.rot ?? 0) + proxy.r }),
          });
          return tl;
        },
      },
    ),
    beat('DEMO.c4', (s) => {
      kill(s, 'taker');
      kill(s, 'card');
      mark(s, 'old-note', { by: 'unmake', becomes: 'new-mark' });
      add(
        s,
        'fold',
        node({
          kind: 'sheet',
          ...at(420, 760),
          width: 300,
          height: 180,
          born: { by: 'sheet', from: 'crease' },
        }),
      );
    }),
    beat('DEMO.c5', (s) => {
      const oldNote = s.nodes['old-note']!;
      kill(s, 'old-note');
      add(
        s,
        'new-mark',
        node({
          kind: 'mono',
          text: ev('radar.pass'),
          x: oldNote.x,
          y: oldNote.y,
          size: 36,
          born: { by: 'printer', becomesFrom: 'old-note' },
        }),
      );
      mark(s, 'typed', { by: 'carry', to: 'bottom' });
      mark(s, 'fold', { by: 'unmake' });
      s.nodes['keeper']!.ink = 0.2;
      s.camera = { ...s.camera, tilt: 18, scale: 1.22 };
    }),
    beat('DEMO.c6', (s) => {
      kill(s, 'typed');
      kill(s, 'fold');
      s.nodes['counter']!.y += 90;
      s.camera = regionCamera('DEMO');
      for (const id of ['new-mark', 'blue', 'title', 'keeper', 'rule', 'speckle', 'counter', 'tick']) {
        const n = s.nodes[id];
        if (!n) continue;
        n.dies =
          id === 'keeper' || id === 'rule' || id === 'counter' || id === 'tick'
            ? { by: 'unmake' }
            : { by: 'carry', to: id === 'title' ? 'left' : 'right' };
      }
    }),
    beat('DEMO.c7', (s) => {
      for (const id of ['new-mark', 'blue', 'title', 'keeper', 'rule', 'speckle', 'counter', 'tick']) {
        if (s.nodes[id]) kill(s, id);
      }
    }),
  ],
};
