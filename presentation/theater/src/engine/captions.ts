// Word-highlighted caption strip with an explicit CaptionState model
// (`pref: auto | on | off`, derived `enabled`, `visible`, `liftPx`).

import gsap from 'gsap';
import { Store, type CaptionPref, type CaptionState, type Listener, type Mode } from './machine';
import { activeWord, type AudioSpan, type NarrationWord } from './narration';

interface IndexedWord {
  word: NarrationWord;
  index: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function chunksOf(words: NarrationWord[]): IndexedWord[][] {
  const chunks: IndexedWord[][] = [];
  let cur: IndexedWord[] = [];
  let chars = 0;
  words.forEach((word, index) => {
    const len = word.w.length + (cur.length ? 1 : 0);
    if (cur.length && (cur.length >= 6 || chars + len > 44)) {
      chunks.push(cur);
      cur = [];
      chars = 0;
    }
    cur.push({ word, index });
    chars += word.w.length + 1;
  });
  if (cur.length) chunks.push(cur);
  return chunks;
}

export class Captions {
  private readonly el: HTMLElement;
  private readonly text: HTMLElement;
  private readonly line: HTMLElement;
  private readonly store = new Store<CaptionState>({
    pref: 'auto',
    enabled: true,
    visible: false,
    liftPx: 0,
  });

  private chunkCache = new Map<string, IndexedWord[][]>();
  private currentHtml = '';
  private lastSpan: AudioSpan | undefined;
  private lastTime = 0;

  constructor(el: HTMLElement) {
    this.el = el;
    this.el.classList.add('caption-strip');
    this.line = document.createElement('div');
    this.line.className = 'caption-line';
    this.text = document.createElement('span');
    this.text.className = 'caption-text';
    this.line.appendChild(this.text);
    this.el.appendChild(this.line);
    gsap.set(this.el, { y: 20, opacity: 0 });
  }

  get state(): CaptionState {
    return this.store.get();
  }

  get enabled(): boolean {
    return this.store.get().enabled;
  }

  subscribe(fn: Listener<CaptionState>): () => void {
    return this.store.subscribe(fn);
  }

  private resolveEnabled(pref: CaptionPref, mode: Mode): boolean {
    if (pref === 'on') return true;
    if (pref === 'off') return false;
    return mode === 'film';
  }

  private applyVisibility(visible: boolean, liftPx: number): void {
    const prev = this.store.get();
    if (prev.visible !== visible) {
      gsap.to(this.el, {
        y: visible ? -liftPx : 20,
        opacity: visible ? 1 : 0,
        duration: visible ? 0.22 : 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    } else if (visible && prev.liftPx !== liftPx) {
      gsap.to(this.el, {
        y: -liftPx,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  private commit(partial: Partial<CaptionState>): void {
    const prev = this.store.get();
    const next: CaptionState = { ...prev, ...partial };
    if (
      next.pref === prev.pref &&
      next.enabled === prev.enabled &&
      next.visible === prev.visible &&
      next.liftPx === prev.liftPx
    ) {
      return;
    }
    this.applyVisibility(next.visible, next.liftPx);
    this.store.set(next);
  }

  private getChunks(span: AudioSpan): IndexedWord[][] {
    let cached = this.chunkCache.get(span.id);
    if (!cached) {
      cached = chunksOf(span.words);
      this.chunkCache.set(span.id, cached);
    }
    return cached;
  }

  setMode(mode: Mode): void {
    const pref = this.store.get().pref;
    const enabled = this.resolveEnabled(pref, mode);
    this.commit({ enabled, visible: enabled ? this.store.get().visible : false });
    if (enabled) this.update(this.lastSpan, this.lastTime);
  }

  setLift(liftPx: number): void {
    this.commit({ liftPx });
  }

  toggle(): void {
    const nextPref: CaptionPref = this.store.get().enabled ? 'off' : 'on';
    const enabled = nextPref === 'on';
    if (!enabled) this.currentHtml = '';
    this.commit({ pref: nextPref, enabled, visible: false });
    if (enabled) this.update(this.lastSpan, this.lastTime);
  }

  update(span: AudioSpan | undefined, masterTime: number): void {
    this.lastSpan = span;
    this.lastTime = masterTime;

    if (!this.store.get().enabled || !span || !span.words.length) {
      this.commit({ visible: false });
      return;
    }

    const local = masterTime - span.start;
    if (local < -0.05 || local > span.duration + 0.15) {
      this.commit({ visible: false });
      return;
    }

    const index = Math.max(0, activeWord(span.words, Math.max(0, local)));
    const chunks = this.getChunks(span);
    let chunk = chunks[0] ?? [];
    for (const candidate of chunks) {
      if ((candidate[0]?.index ?? 0) <= index) chunk = candidate;
      else break;
    }

    const html = chunk
      .map(({ word, index: i }) => {
        let cls = 'cw-next';
        if (i === index) cls = 'cw-now';
        else if (i < index) cls = 'cw-past';
        return `<span class="${cls}">${escapeHtml(word.w)}</span>`;
      })
      .join(' ');

    if (html !== this.currentHtml) {
      this.currentHtml = html;
      this.text.innerHTML = html;
    }
    this.commit({ visible: true });
  }
}
