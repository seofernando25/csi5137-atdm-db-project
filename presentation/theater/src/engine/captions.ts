// Caption strip: off by default, C toggles. Lines come from captions.json
// (generated from the screenplay's suggested lines). Wiped on, wiped off.

import gsap from 'gsap';
import captionsData from '../data/captions.json';

type CaptionsMap = Record<string, string[]>;

export class Captions {
  private el: HTMLElement;
  private text: HTMLElement;
  private line: HTMLElement;
  private current = '';
  enabled = false;

  constructor(el: HTMLElement) {
    this.el = el;
    this.el.classList.add('caption-strip');
    this.line = document.createElement('div');
    this.line.className = 'caption-line';
    this.text = document.createElement('span');
    this.text.className = 'caption-text';
    this.line.appendChild(this.text);
    this.el.appendChild(this.line);
    gsap.set(this.el, { y: 24, opacity: 0 });
  }

  toggle(): void {
    this.enabled = !this.enabled;
    gsap.to(this.el, {
      y: this.enabled ? 0 : 24,
      opacity: this.enabled ? 1 : 0,
      duration: 0.35,
      ease: 'power2.out',
    });
    if (!this.enabled) this.current = '';
  }

  show(label: string): void {
    if (!this.enabled) return;
    const map = captionsData as CaptionsMap;
    const lines = map[label] ?? [];
    const next = lines.join(' ');
    if (!next || next === this.current) return;
    this.current = next;
    gsap.to(this.line, {
      clipPath: 'inset(0 0 0 100%)',
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        this.text.textContent = next;
        gsap.fromTo(
          this.line,
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'power1.inOut' },
        );
      },
    });
  }
}
