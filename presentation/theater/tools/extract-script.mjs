#!/usr/bin/env node
// Reads presentation/screenplay/04_script.md and 02_timing.md and writes
// src/data/manifest.json and src/data/captions.json. The parser is exported so
// verify-script.mjs can re-derive the same values and detect drift.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const SCRIPT = join(ROOT, 'presentation/screenplay/04_script.md');
const TIMING = join(ROOT, 'presentation/screenplay/02_timing.md');
const OUT_DIR = join(HERE, '..', 'src', 'data');

export function mmss(s) {
  const m = /^(\d+):(\d\d)$/.exec(s);
  if (!m) throw new Error(`bad mm:ss "${s}"`);
  return Number(m[1]) * 60 + Number(m[2]);
}

export function parseTiming(md) {
  const rows = [];
  for (const line of md.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 10) continue;
    if (!/^S\d\d$/.test(cells[1])) continue;
    rows.push({
      id: cells[1],
      title: cells[2],
      speaker: cells[3],
      start: mmss(cells[4]),
      duration: Number(cells[5]),
      energy: Number(cells[7]),
      transition: cells[8],
    });
  }
  return rows;
}

export function parseScript(md) {
  const lines = md.split('\n');
  const scenes = [];
  let current = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const heading = /^### (S\d\d) · (.*?) · (\d\d:\d\d)–(\d\d:\d\d)(.*)$/.exec(line);
    if (heading) {
      current = {
        id: heading[1],
        title: heading[2],
        start: mmss(heading[3]),
        end: mmss(heading[4]),
        body: [],
      };
      scenes.push(current);
    } else if (current && /^## /.test(line)) {
      current = null;
    } else if (current) {
      current.body.push(line);
    }
  }
  return scenes;
}

function joinParagraphLines(lines) {
  return lines.join('\n').replace(/\n(?!\n)/g, ' ');
}

function screenParagraph(body) {
  const text = body.join('\n');
  const m = /\*\*Screen\.\*\*([\s\S]*?)(?:\n\n|\*\*Clicks\.\*\*|\*\*They learn)/.exec(text);
  if (!m) return '';
  return joinParagraphLines(m[1].split('\n'));
}

export function clickLabels(body) {
  const screen = screenParagraph(body);
  const nums = new Set();
  for (const m of screen.matchAll(/Click\s+(\d+)/gi)) nums.add(Number(m[1]));
  const max = Math.max(0, ...nums);
  // Some scenes only name a later click ("from click 5" in S04) while the earlier
  // builds are described in prose. The highest click named is the beat count.
  return Array.from({ length: max }, (_, i) => i + 1);
}

function captionParagraphs(body) {
  const text = body.join('\n');
  const m = /\*\*Lines\.\*\*([\s\S]*?)(?:\n\n---|\n\nSources:|\n\n\*\*|$)/.exec(text);
  if (!m) return [];
  const paras = [];
  let cur = [];
  const flush = () => {
    if (cur.length) {
      const joined = cur.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) paras.push(joined.replace(/^[ABC]:\s*/, ''));
      cur = [];
    }
  };
  for (const raw of m[1].split('\n')) {
    if (!raw.startsWith('>')) {
      flush();
      continue;
    }
    const content = raw.replace(/^>\s?/, '').trim();
    if (!content) flush();
    else cur.push(content);
  }
  flush();
  return paras;
}

export function buildData() {
  const scriptMd = readFileSync(SCRIPT, 'utf8');
  const timingMd = readFileSync(TIMING, 'utf8');
  const scriptScenes = parseScript(scriptMd);
  const timing = parseTiming(timingMd);

  if (!scriptScenes.length) throw new Error('no scenes found in 04_script.md');
  if (scriptScenes.length !== timing.length) {
    throw new Error(`scene count drift: script ${scriptScenes.length}, timing ${timing.length}`);
  }

  const manifest = [];
  const captions = {};
  let total = 0;
  for (const scene of scriptScenes) {
    const row = timing.find((r) => r.id === scene.id);
    if (!row) throw new Error(`timing row missing for ${scene.id}`);
    if (row.start !== scene.start) {
      throw new Error(`${scene.id}: timing start ${row.start}s != heading start ${scene.start}s`);
    }
    if (row.duration !== scene.end - scene.start) {
      throw new Error(
        `${scene.id}: timing duration ${row.duration}s != heading span ${scene.end - scene.start}s`,
      );
    }
    total += row.duration;

    const clicks = clickLabels(scene.body);
    const beatLabels = [scene.id, ...clicks.map((n) => `${scene.id}.c${n}`)];
    manifest.push({
      id: scene.id,
      title: scene.title,
      speaker: row.speaker,
      filmDuration: row.duration,
      clicks,
      energy: row.energy,
      transition: row.transition,
    });

    const paras = captionParagraphs(scene.body);
    for (const label of beatLabels) captions[label] = [];
    paras.forEach((p, i) => {
      const idx = paras.length <= beatLabels.length
        ? Math.min(beatLabels.length - 1, i)
        : Math.min(beatLabels.length - 1, Math.floor((i * beatLabels.length) / paras.length));
      captions[beatLabels[idx]].push(p);
    });
  }

  if (total !== 1080) throw new Error(`timing total is ${total}s, must be 1080s`);
  return { manifest, captions, total, timing };
}

function main() {
  const { manifest, captions } = buildData();
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  writeFileSync(join(OUT_DIR, 'captions.json'), JSON.stringify(captions, null, 2) + '\n');
  console.log(`script: ${manifest.length} scenes, ${manifest.reduce((n, s) => n + s.clicks.length + 1, 0)} beats -> manifest.json, captions.json`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
