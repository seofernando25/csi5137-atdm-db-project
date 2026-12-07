// Static checks over every beat state, without a browser (theater-verify §2a).

import { diff } from '../src/engine/diff';
import type { Scene, StageState } from '../src/engine/state';
import { evidence } from '../src/data/evidence';
import { scenes } from '../src/scenes/index';
import manifest from '../src/data/manifest.json';
import { region } from '../src/engine/world';

interface ManifestScene {
  id: string;
  clicks: number[];
}

const problems: string[] = [];
const fail = (msg: string) => problems.push(msg);

const manifestById = new Map((manifest as ManifestScene[]).map((m) => [m.id, m]));
const labels = new Set<string>();

const built: Array<{ scene: Scene; label: string; state: StageState; morph?: string[] }> = [];
let prev: StageState | null = null;

for (const scene of scenes) {
  for (const beat of scene.beats) {
    if (labels.has(beat.label)) fail(`duplicate beat label ${beat.label}`);
    labels.add(beat.label);
    const ctx = { scene: scene.id, beat: beat.label, region: region(scene.id) };
    const state = beat.state(
      prev ?? { camera: { x: 0, y: 0, scale: 1, tilt: 0 }, nodes: {} },
      ctx,
    );
    built.push({ scene, label: beat.label, state, morph: beat.morph });
    prev = state;
  }
}

// Labels must match the manifest for every real scene.
for (const scene of scenes) {
  const m = manifestById.get(scene.id);
  if (!m) continue;
  const expected = [m.id, ...m.clicks.map((c) => `${m.id}.c${c}`)];
  const actual = scene.beats.map((b) => b.label);
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    fail(`${scene.id}: beats ${actual.join(',')} != manifest ${expected.join(',')}`);
  }
}

// Per-transition spine rules.
const kindOf = new Map<string, string>();
const dead = new Set<string>();
const alive = new Set<string>();

for (let i = 0; i < built.length; i++) {
  const b = built[i]!;
  const state = b.state;

  for (const [id, n] of Object.entries(state.nodes)) {
    const k = kindOf.get(id);
    if (k === undefined) kindOf.set(id, n.kind);
    else if (k !== n.kind) fail(`${b.label}: id ${id} changed kind ${k} -> ${n.kind}`);
    if (dead.has(id)) fail(`${b.label}: id ${id} reappears after it died`);
    alive.add(id);
    if (n.text && 'ev' in n.text && !evidence[n.text.ev]) {
      fail(`${b.label}: unknown evidence ref ${n.text.ev}`);
    }
  }
  for (const id of alive) if (!(id in state.nodes)) dead.add(id);

  // Visible prose budget.
  let words = 0;
  for (const n of Object.values(state.nodes)) {
    if ((n.kind === 'serif' || n.kind === 'sans') && n.reveal > 0 && n.ink > 0.2) {
      const text = n.text && 'prose' in n.text ? n.text.prose : '';
      words += text
        .split(/\s+/)
        .filter((w) => w && !/^[\d.,%×+\-–:()]+$/.test(w)).length;
    }
  }
  if (words > 6) fail(`${b.label}: ${words} prose words visible`);

  if (i === 0) continue;
  const a = built[i - 1]!;
  try {
    diff(a.state, b.state);
  } catch (e) {
    fail(`${a.label} -> ${b.label}: ${(e as Error).message}`);
    continue;
  }
  for (const [id, to] of Object.entries(b.state.nodes)) {
    const from = a.state.nodes[id];
    if (!from) continue;
    const ta = JSON.stringify(from.text);
    const tb = JSON.stringify(to.text);
    if (ta !== tb && !b.morph?.includes(id)) {
      fail(`${b.label}: text of ${id} changed without a morph cue`);
    }
    if (from.role !== to.role) {
      if (from.role === 'comparator' || to.role === 'comparator') {
        fail(`${b.label}: comparator role changed on ${id} (${from.role} -> ${to.role})`);
      } else if (to.role !== 'disagree') {
        fail(`${b.label}: illegal role change on ${id} (${from.role} -> ${to.role})`);
      }
    }
  }
}

// Drag islands must name real beat labels.
for (const scene of scenes) {
  for (const beat of scene.beats) {
    if (!beat.drag) continue;
    const endpoints =
      'between' in beat.drag ? beat.drag.between : beat.drag.closest;
    for (const label of endpoints) {
      if (!labels.has(label)) fail(`${beat.label}: drag endpoint ${label} is not a beat`);
    }
  }
}

if (problems.length) {
  for (const p of problems.slice(0, 40)) console.error(`verify:states: ${p}`);
  console.error(`verify:states: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`states: ${built.length} beats, ${Math.max(0, built.length - 1)} transitions, 0 problems`);
