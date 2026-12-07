#!/usr/bin/env node
// Grep-based rule lint over src/** and index.html. Each rule prints file:line rule.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const THEATER = join(HERE, '..');
const SRC = join(THEATER, 'src');

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const hits = [];
const hit = (file, line, rule) => hits.push(`${relative(THEATER, file)}:${line} ${rule}`);
const isComment = (line) => /^\s*(\/\/|\/\*|\*|<!--)/.test(line);

const files = [...walk(SRC), join(THEATER, 'index.html')];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');
  const isData = file.startsWith(join(SRC, 'data'));
  const isScene = file.startsWith(join(SRC, 'scenes'));
  const isCss = file.endsWith('.css');
  lines.forEach((line, i) => {
    const n = i + 1;
    if (isComment(line)) return;
    if (!isData) {
      if (/\.style\.display|\.style\.visibility/.test(line)) hit(file, n, 'display-toggle');
      if (isCss && /display\s*:\s*none|visibility\s*:/.test(line)) hit(file, n, 'display-toggle');
      if (isCss && /transition\s*:/.test(line)) hit(file, n, 'css-transition');
      if (/back\.|elastic|bounce/.test(line)) hit(file, n, 'banned-ease');
      if (/Math\.random/.test(line)) hit(file, n, 'random');
      if (/green|#0f0\b|#00ff00|rgb\(\s*0\s*,\s*128/i.test(line)) hit(file, n, 'green');
      if (/Date\.now|performance\.now/.test(line) && !/hooks\.ts|timeline\.ts/.test(file)) {
        hit(file, n, 'wall-clock');
      }
    }
    if (/steps\(/.test(line) && !/recipes\.ts/.test(file)) hit(file, n, 'steps-outside-typist');
    if (/data-todo/.test(line)) hit(file, n, 'data-todo');
    if (isScene && /\btext:\s*['"]/.test(line)) hit(file, n, 'literal-node-text');
    if (isScene && /document\.|querySelector|\.style\./.test(line)) hit(file, n, 'scene-touches-dom');
    if (isScene) {
      const prose = /prose@(\S+):\s*(.*)/.exec(line);
      if (prose) {
        const words = prose[2]
          .split(/\s+/)
          .filter((w) => w && !/^[\d.,%×+\-–:()]+$/.test(w));
        if (words.length > 6) hit(file, n, 'prose-budget');
      }
    }
  });
}

if (hits.length) {
  for (const h of hits) console.error(`lint:rules: ${h}`);
  process.exit(1);
}
console.log('lint:rules: 0 hits');
