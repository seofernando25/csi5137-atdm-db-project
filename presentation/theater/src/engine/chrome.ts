// UI chrome: index, help and mode badge on paper cards that slide in from the
// top edge. Chrome lives above the world, outside the camera, and is not on the
// master timeline; it has its own small tweens and hides itself after 2 s.

import gsap from 'gsap';

export interface ChromeEntry {
  label: string;
  title: string;
}

export type ChromeKind = 'index' | 'help' | 'mode';

const HELP_LINES = [
  ['Space / click', 'play/pause in film, next beat in present'],
  ['← / →', 'seek ±5 s in film, prev/next beat in present'],
  ['PgUp / PgDn', 'previous / next beat'],
  ['P', 'film / present'],
  ['C', 'captions'],
  ['M', 'mute narration'],
  ['hover bottom', 'timeline scrubber & controls'],
  ['G', 'scene index'],
  ['Home', 'jump to start'],
  ['F', 'fullscreen'],
  ['?', 'this help'],
  ['Esc', 'close chrome'],
];

export class Chrome {
  private root: HTMLElement;
  private cards = new Map<ChromeKind, HTMLElement>();
  private opened: ChromeKind | null = null;
  private hideCall?: gsap.core.Tween;
  private modeText: HTMLElement;

  constructor(
    root: HTMLElement,
    entries: ChromeEntry[],
    onTravel: (label: string) => void,
    private modeLabel: () => string,
  ) {
    this.root = root;
    this.root.classList.add('chrome');
    this.modeText = document.createElement('span');

    const index = this.card('index');
    entries.forEach((e, i) => {
      const row = document.createElement('button');
      row.className = 'chrome-row';
      row.innerHTML = `<span class="chrome-num">${String(i + 1).padStart(2, '0')}</span><span>${e.title}</span>`;
      row.addEventListener('click', () => {
        onTravel(e.label);
        this.close();
      });
      index.appendChild(row);
    });

    const help = this.card('help');
    for (const [key, what] of HELP_LINES) {
      const row = document.createElement('div');
      row.className = 'chrome-row';
      row.innerHTML = `<span class="chrome-key">${key}</span><span>${what}</span>`;
      help.appendChild(row);
    }

    const mode = this.card('mode');
    mode.appendChild(this.modeText);

    this.noteActivity();
  }

  private card(kind: ChromeKind): HTMLElement {
    const el = document.createElement('div');
    el.className = `chrome-card chrome-${kind}`;
    el.dataset.id = `chrome-${kind}`;
    gsap.set(el, { yPercent: -140 });
    this.root.appendChild(el);
    this.cards.set(kind, el);
    return el;
  }

  show(kind: ChromeKind): void {
    if (this.opened && this.opened !== kind) this.close();
    this.opened = kind;
    if (kind === 'mode') this.modeText.textContent = this.modeLabel();
    const el = this.cards.get(kind)!;
    gsap.to(el, { yPercent: 0, duration: 0.45, ease: 'power3.out' });
    this.noteActivity();
  }

  toggle(kind: ChromeKind): void {
    if (this.opened === kind) this.close();
    else this.show(kind);
  }

  close(): void {
    if (!this.opened) return;
    const el = this.cards.get(this.opened)!;
    gsap.to(el, { yPercent: -140, duration: 0.35, ease: 'power2.in' });
    this.opened = null;
  }

  noteActivity(): void {
    this.hideCall?.kill();
    if (!this.opened) return;
    this.hideCall = gsap.delayedCall(2, () => this.close());
  }
}
