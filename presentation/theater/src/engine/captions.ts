// Word-highlighted caption strip driven directly by the active AudioSpan's
// Whisper word timestamps. Shows <=6-word chunks with past/now/next styling,
// hides cleanly during silence (e.g. title card), and lifts smoothly when the
// bottom scrubber bar is visible.

import gsap from 'gsap';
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
  private el: HTMLElement;
  private text: HTMLElement;
  private line: HTMLElement;
  private chunkCache = new Map<string, IndexedWord[][]>();
  private currentHtml = '';
  private shown = false;
  private liftPx = 0;
  private lastSpan: AudioSpan | undefined;
  private lastTime = 0;

  enabled = false;
  userToggled = false;
  onChange?: (enabled: boolean) => void;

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

  private getChunks(span: AudioSpan): IndexedWord[][] {
    let cached = this.chunkCache.get(span.id);
    if (!cached) {
      cached = chunksOf(span.words);
      this.chunkCache.set(span.id, cached);
    }
    return cached;
  }

  private setVisible(visible: boolean): void {
    if (this.shown === visible) return;
    this.shown = visible;
    gsap.to(this.el, {
      y: visible ? -this.liftPx : 20,
      opacity: visible ? 1 : 0,
      duration: visible ? 0.22 : 0.18,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  /** Shift captions up when the bottom scrubber bar is visible so they never overlap. */
  setLift(px: number): void {
    if (this.liftPx === px) return;
    this.liftPx = px;
    if (this.shown) {
      gsap.to(this.el, {
        y: -this.liftPx,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }

  setEnabled(enabled: boolean, fromUser = false): void {
    if (fromUser) this.userToggled = true;
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    if (!enabled) {
      this.currentHtml = '';
      this.setVisible(false);
    } else {
      this.update(this.lastSpan, this.lastTime);
    }
    this.onChange?.(this.enabled);
  }

  toggle(): void {
    this.setEnabled(!this.enabled, true);
  }

  update(span: AudioSpan | undefined, masterTime: number): void {
    this.lastSpan = span;
    this.lastTime = masterTime;

    if (!this.enabled || !span || !span.words.length) {
      this.setVisible(false);
      return;
    }

    const local = masterTime - span.start;
    if (local < -0.05 || local > span.duration + 0.15) {
      this.setVisible(false);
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
    this.setVisible(true);
  }
}
