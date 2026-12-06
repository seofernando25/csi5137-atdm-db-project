#!/usr/bin/env node
// Re-derives the manifest and captions from the screenplay and compares them
// with what is checked in. Also checks that every prose string used by a scene
// appears verbatim in 04_script.md.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildData } from './extract-script.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const THEATER = join(HERE, '..');
const SCRIPT = join(ROOT, 'presentation/screenplay/04_script.md');

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const problems = [];
const { manifest, captions } = buildData();
const storedManifest = JSON.parse(readFileSync(join(THEATER, 'src/data/manifest.json'), 'utf8'));
const storedCaptions = JSON.parse(readFileSync(join(THEATER, 'src/data/captions.json'), 'utf8'));

if (JSON.stringify(storedManifest) !== JSON.stringify(manifest)) {
  problems.push('manifest.json is stale: run bun run gen');
}
if (JSON.stringify(storedCaptions) !== JSON.stringify(captions)) {
  problems.push('captions.json is stale: run bun run gen');
}

const scriptText = readFileSync(SCRIPT, 'utf8');
let proseRefs = 0;
for (const file of walk(join(THEATER, 'src'))) {
  if (!file.endsWith('.ts')) continue;
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/prose\(\s*(['"])((?:(?!\1).)*)\1\s*\)/g)) {
    proseRefs++;
    const text = m[2];
    if (!scriptText.includes(text)) {
      problems.push(`${relative(THEATER, file)}: prose not in the screenplay: "${text}"`);
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error(`verify:script: ${p}`);
  process.exit(1);
}
console.log(
  `script: ${manifest.length} scenes, ${Object.keys(captions).length} caption labels, ` +
    `${proseRefs} prose refs, 0 problems`,
);
