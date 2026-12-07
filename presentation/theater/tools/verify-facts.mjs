#!/usr/bin/env node
// Every mono string is an evidence reference, and every evidence string is
// verbatim in its source file at the recorded line. Any data-todo fails.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const THEATER = join(HERE, '..');
const DATA = join(THEATER, 'src/data/evidence.ts');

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
const src = readFileSync(DATA, 'utf8');
const entries = new Map();
for (const line of src.split('\n')) {
  const m = /^\s*("(?:[^"\\]|\\.)*"):\s*(\{.*\})\s*,?\s*$/.exec(line);
  if (!m) continue;
  entries.set(JSON.parse(m[1]), JSON.parse(m[2]));
}
if (entries.size === 0) problems.push('evidence.ts has no entries');

const fileCache = new Map();
function linesOf(rel) {
  if (fileCache.has(rel)) return fileCache.get(rel);
  const abs = join(ROOT, rel);
  if (!existsSync(abs)) {
    problems.push(`evidence source missing: ${rel}`);
    fileCache.set(rel, []);
    return [];
  }
  const ls = readFileSync(abs, 'utf8')
    .split('\n')
    .map((l) => l.replace(/\r$/, ''));
  fileCache.set(rel, ls);
  return ls;
}

for (const [name, entry] of entries) {
  const [file, anchor] = entry.src.split('#');
  if (anchor && /^L\d+$/.test(anchor)) {
    const n = Number(anchor.slice(1));
    const line = linesOf(file)[n - 1];
    if (line !== entry.text && !(line ?? '').includes(entry.text)) {
      problems.push(
        `${name}: text "${entry.text}" is not ${file} line ${n} ("${line ?? 'missing'}")`,
      );
    }
  } else if (anchor) {
    problems.push(`${name}: unsupported src anchor ${anchor}`);
  } else if (!existsSync(join(ROOT, file))) {
    problems.push(`${name}: src ${file} does not exist`);
  }
}

let refs = 0;
for (const file of walk(join(THEATER, 'src'))) {
  if (!file.endsWith('.ts')) continue;
  if (file.startsWith(join(THEATER, 'src/data'))) continue;
  const text = readFileSync(file, 'utf8');
  if (/data-todo/.test(text)) problems.push(`${relative(THEATER, file)}: data-todo left in source`);
  for (const m of text.matchAll(/ev\(\s*'([^']+)'\s*\)|ev:\s*'([^']+)'/g)) {
    refs++;
    const name = m[1] ?? m[2];
    if (!entries.has(name)) {
      problems.push(`${relative(THEATER, file)}: unknown evidence reference "${name}"`);
    }
  }
}

const index = readFileSync(join(THEATER, 'index.html'), 'utf8');
if (/data-todo/.test(index)) problems.push('index.html: data-todo left in source');

if (problems.length) {
  for (const p of problems) console.error(`verify:facts: ${p}`);
  process.exit(1);
}
console.log(`facts: ${entries.size} evidence strings verbatim, ${refs} refs, 0 problems`);
