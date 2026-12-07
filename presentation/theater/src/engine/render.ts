// render(state): pure and idempotent. One DOM node per id, created once at boot
// from the union of every state. Ids absent from a state are rendered at reveal 0
// in their birth geometry -- nothing is ever inserted or removed while visible.

import { evidence } from '../data/evidence';
import { applyCamera } from './camera';
import { enterStart, exitEnd } from './recipes';
import { rng, hash } from './rng';
import type { Node, StageState } from './state';
import { isEv } from './state';

const SVG_NS = 'http://www.w3.org/2000/svg';

interface View {
  id: string;
  kind: Node['kind'];
  el: Element;
  textEl?: HTMLElement;
  bleedEl?: HTMLElement;
  chars?: HTMLElement[];
  carriage?: HTMLElement;
  caret?: HTMLElement;
  pathEl?: SVGPathElement;
  pathLen?: number;
  dotEls?: SVGCircleElement[];
  sheetEl?: HTMLElement;
  shown?: string;
  base: Node;
}

let views = new Map<string, View>();
let htmlLayer: HTMLElement;
let svgLayer: SVGSVGElement;
// Beat states in order; render() uses reference identity to tell pre-birth
// resting (recipe start geometry) from post-death resting (recipe end).
let ordered: StageState[] = [];
const firstIndex = new Map<string, number>();
const restBefore = new Map<string, Node>();
const restAfter = new Map<string, Node>();

export function resolveText(n: Node): string {
  if (!n.text) return '';
  if (isEv(n.text)) {
    const entry = evidence[n.text.ev];
    if (!entry) throw new Error(`Unknown evidence reference "${n.text.ev}"`);
    return entry.text;
  }
  return n.text.prose;
}

function makeTextNode(n: Node): {
  el: HTMLElement;
  textEl: HTMLElement;
  bleedEl: HTMLElement;
  chars?: HTMLElement[];
} {
  const el = document.createElement('div');
  el.className = `node text-node kind-${n.kind}`;
  el.dataset.id = '';
  const text = resolveText(n);
  const textEl = document.createElement('span');
  textEl.className = 'text';
  const bleedEl = document.createElement('span');
  bleedEl.className = 'text bleed';
  bleedEl.setAttribute('aria-hidden', 'true');
  bleedEl.textContent = text;
  if (n.kind === 'number') {
    textEl.style.whiteSpace = 'pre';
    const chars: HTMLElement[] = [];
    for (const ch of text) {
      const span = document.createElement('span');
      span.className = 'glyph-char';
      span.textContent = ch;
      textEl.appendChild(span);
      chars.push(span);
    }
    el.appendChild(textEl);
    el.appendChild(bleedEl);
    return { el, textEl, bleedEl, chars };
  }
  textEl.textContent = text;
  el.appendChild(textEl);
  el.appendChild(bleedEl);
  return { el, textEl, bleedEl };
}

export function buildWorld(states: StageState[]): void {
  const html = document.getElementById('html-layer');
  const svg = document.getElementById('svg-layer');
  if (!html || !svg) throw new Error('Missing layers');
  htmlLayer = html;
  svgLayer = svg as unknown as SVGSVGElement;
  htmlLayer.innerHTML = '';
  svgLayer.innerHTML = '';
  views = new Map();

  const union = new Map<string, Node>();
  ordered = states;
  firstIndex.clear();
  restBefore.clear();
  restAfter.clear();
  states.forEach((s, i) => {
    for (const [id, n] of Object.entries(s.nodes)) {
      if (!union.has(id)) {
        union.set(id, n);
        firstIndex.set(id, i);
        // Resting before birth: the recipe's start, so the first tween frame
        // is continuous with the hold. Ink stays as declared (invisibility
        // comes from reveal/clip/position, never a resting opacity of 0).
        restBefore.set(id, enterStart(n));
      }
      // Last appearance wins; if it declares an exit, rest at its end.
      restAfter.set(id, n.dies ? exitEnd(n) : { ...n });
    }
  });

  for (const [id, n] of union) {
    if (n.kind === 'stroke' || n.kind === 'icon') {
      const p = document.createElementNS(SVG_NS, 'path');
      p.dataset.id = id;
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      p.setAttribute('d', n.path ?? 'M0 0 L100 0');
      svgLayer.appendChild(p);
      const pathLen = p.getTotalLength();
      p.style.strokeDasharray = `${pathLen}`;
      views.set(id, { id, kind: n.kind, el: p, pathEl: p, pathLen, base: n });
    } else if (n.kind === 'dots') {
      const g = document.createElementNS(SVG_NS, 'g');
      g.dataset.id = id;
      const count = n.dots ?? 40;
      const random = rng(hash(id));
      const w = n.width ?? 200;
      const h = n.height ?? 120;
      const dotEls: SVGCircleElement[] = [];
      for (let i = 0; i < count; i++) {
        const c = document.createElementNS(SVG_NS, 'circle');
        c.setAttribute('cx', `${(random() - 0.5) * w}`);
        c.setAttribute('cy', `${(random() - 0.5) * h}`);
        c.setAttribute('r', '3');
        g.appendChild(c);
        dotEls.push(c);
      }
      svgLayer.appendChild(g);
      views.set(id, { id, kind: n.kind, el: g, dotEls, base: n });
    } else if (n.kind === 'sheet') {
      const el = document.createElement('div');
      el.className = 'node sheet-node';
      el.dataset.id = id;
      el.style.width = `${n.width ?? 400}px`;
      el.style.height = `${n.height ?? 260}px`;
      htmlLayer.appendChild(el);
      views.set(id, { id, kind: n.kind, el, sheetEl: el, base: n });
    } else {
      const { el, textEl, chars } = makeTextNode(n);
      el.dataset.id = id;
      let carriage: HTMLElement | undefined;
      let caret: HTMLElement | undefined;
      if (n.kind === 'mono') {
        carriage = document.createElement('i');
        carriage.className = 'carriage';
        el.appendChild(carriage);
        caret = document.createElement('i');
        caret.className = 'caret';
        el.appendChild(caret);
      }
      htmlLayer.appendChild(el);
      views.set(id, { id, kind: n.kind, el, textEl, chars, carriage, caret, base: n });
    }
  }

  // Font metrics are stable only after fonts are ready (main.ts awaits this).
  for (const v of views.values()) {
    if (v.textEl) v.textEl.style.fontSize = `${v.base.size ?? 40}px`;
  }
}

export function setNodeText(id: string, n: Node): void {
  const v = views.get(id);
  if (!v) throw new Error(`setNodeText: unknown id "${id}"`);
  if (!v.textEl) return;
  const text = resolveText(n);
  if (v.chars) {
    const chars = [...text].map((ch) => {
      const span = document.createElement('span');
      span.className = 'glyph-char';
      span.textContent = ch;
      return span;
    });
    v.textEl.replaceChildren(...chars);
    v.chars = chars;
  } else {
    v.textEl.textContent = text;
    if (v.bleedEl) v.bleedEl.textContent = text;
    v.el.setAttribute('aria-label', text);
  }
}

function roleClass(role: Node['role']): string {
  return `role-${role}`;
}

function applyNode(id: string, n: Node): void {
  const v = views.get(id);
  if (!v) throw new Error(`renderNode: unknown id "${id}" (not in the boot union)`);
  if (v.textEl && v.kind !== 'sheet') {
    const want = resolveText(n);
    const have = v.shown ?? resolveText(v.base);
    if (want !== have) setNodeText(id, n);
    v.shown = want;
  }
  const scale = n.scale ?? 1;
  const rot = n.rot ?? 0;
  const baseTransform = `translate(${n.x}px, ${n.y}px) rotate(${rot}deg) scale(${scale})`;

  v.el.classList.forEach((c) => {
    if (c.startsWith('role-')) v.el.classList.remove(c);
  });
  v.el.classList.add(roleClass(n.role));
  v.el.setAttribute('data-reveal', `${n.reveal}`);
  v.el.setAttribute('data-role', n.role);
  v.el.setAttribute('data-kind', n.kind);
  (v.el as HTMLElement).style.zIndex = `${n.layer ?? 1}`;
  (v.el as HTMLElement).style.opacity = `${n.ink}`;

  if (v.kind === 'stroke' || v.kind === 'icon') {
    const p = v.pathEl!;
    p.style.transform = baseTransform;
    p.style.transformOrigin = '0 0';
    p.style.strokeWidth = `${n.size ?? 2}`;
    p.style.strokeDashoffset = `${(1 - n.reveal) * (v.pathLen ?? 0)}`;
  } else if (v.kind === 'dots') {
    const g = v.el as SVGElement;
    g.style.transform = baseTransform;
    g.style.transformOrigin = '0 0';
    const els = v.dotEls ?? [];
    els.forEach((c, i) => {
      const p = Math.max(0, Math.min(1, n.reveal * els.length - i));
      c.style.opacity = `${p}`;
      c.style.transform = `scale(${p})`;
      c.setAttribute('transform-origin', `${c.getAttribute('cx')} ${c.getAttribute('cy')}`);
    });
  } else if (v.kind === 'sheet') {
    const el = v.sheetEl!;
    el.style.transform = `${baseTransform} scaleY(${Math.max(0, n.reveal)})`;
    el.style.transformOrigin = '0 0';
  } else {
    const el = v.el as HTMLElement;
    el.style.transform = baseTransform;
    el.style.transformOrigin = '0 0';
    el.style.fontSize = `${n.size ?? 40}px`;
    if (v.chars) {
      const count = v.chars.length;
      v.chars.forEach((ch, i) => {
        const p = Math.max(0, Math.min(1, n.reveal * count - i));
        ch.style.opacity = `${p}`;
        ch.style.transform = `translateY(${(p - 1) * 18}px)`;
      });
    } else if (v.textEl) {
      v.textEl.style.clipPath = `inset(0 ${(1 - n.reveal) * 100}% 0 0)`;
    }
    if (v.bleedEl) {
      const bleed = n.role === 'disagree' ? 0 : (n.bleed ?? 0);
      v.bleedEl.style.clipPath = `circle(${bleed * 150}% at 50% 50%)`;
      v.bleedEl.style.opacity = bleed > 0 ? '1' : '0';
    }
    if (v.carriage) {
      const width = v.textEl?.offsetWidth ?? 0;
      v.carriage.style.transform = `translateX(${width * n.reveal}px)`;
      v.carriage.style.opacity = n.reveal > 0 && n.reveal < 1 ? '1' : '0';
    }
    if (v.caret) {
      const width = (v.textEl?.offsetWidth ?? 0) * n.reveal;
      v.caret.style.transform = `translateX(${width}px)`;
      v.caret.style.opacity = n.reveal > 0 && n.reveal < 1 ? '1' : '0';
    }
  }
}

export function render(state: StageState, like: StageState = state): void {
  applyCamera(state.camera);
  const idx = ordered.indexOf(like);
  for (const [id, v] of views) {
    const n = state.nodes[id];
    if (n) {
      applyNode(id, n);
      continue;
    }
    // Absent: rest at the recipe endpoint on the correct side of the id's life.
    const first = firstIndex.get(id) ?? 0;
    const rest = idx >= 0 && idx < first ? restBefore.get(id) : restAfter.get(id);
    applyNode(id, rest ?? { ...v.base, reveal: 0 });
  }
}

export function renderNode(id: string, n: Node): void {
  applyNode(id, n);
}

export interface Snap {
  id: string;
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  reveal: number;
  display: string;
  visibility: string;
}

export function snapshot(): Snap[] {
  const stage = document.getElementById('stage') as HTMLElement;
  const sr = stage.getBoundingClientRect();
  const out: Snap[] = [];
  const els = document.querySelectorAll<HTMLElement>('#world [data-id], #chrome [data-id]');
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    let opacity = 1;
    let cur: HTMLElement | null = el;
    while (cur && cur.id !== 'viewport') {
      opacity *= Number(getComputedStyle(cur).opacity || '1');
      cur = cur.parentElement;
    }
    const cs = getComputedStyle(el);
    const textEl = el.querySelector<HTMLElement>('.text:not(.bleed)');
    out.push({
      id: el.dataset.id ?? '',
      text: textEl?.textContent ?? el.textContent ?? '',
      x: r.left - sr.left,
      y: r.top - sr.top,
      w: r.width,
      h: r.height,
      opacity,
      reveal: Number(el.dataset.reveal ?? '1'),
      display: cs.display,
      visibility: cs.visibility,
    });
  });
  return out;
}

export function nodeExists(id: string): boolean {
  return views.has(id);
}
