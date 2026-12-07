// Drag islands: present mode only, at a hold, between two scripted beat states.
// The picture is interpolate(a, b, t); release snaps to the nearest endpoint and
// the click path always does the same thing, so dragging is never required.

import gsap from 'gsap';
import { interpolate } from './interpolate';
import { render } from './render';
import type { Controller } from './timeline';
import type { StageState } from './state';

interface Island {
  beatIndex: number;
  handle: string;
  aLabel: string;
  bLabel: string;
  aState: StageState;
  bState: StageState;
}

export class DragIslands {
  private islands: Island[] = [];
  private active: Island | null = null;
  private dragging = false;
  private proxy = { t: 0 };

  constructor(
    private controller: Controller,
    private stage: HTMLElement,
  ) {
    const show = controller.show;
    for (const scene of show.scenes) {
      for (const beat of scene.beats) {
        if (!beat.drag) continue;
        const island = beat.drag;
        const aLabel = 'between' in island ? island.between[0] : beat.label;
        const bLabel =
          'between' in island ? island.between[1] : (island.closest[island.closest.length - 1] ?? '');
        const aBeat = show.beats.find((x) => x.label === aLabel);
        const bBeat = show.beats.find((x) => x.label === bLabel);
        const beatIndex = show.beats.findIndex((x) => x.label === beat.label);
        if (!aBeat || !bBeat || beatIndex < 0) continue;
        this.islands.push({
          beatIndex,
          handle: island.handle,
          aLabel,
          bLabel,
          aState: aBeat.state,
          bState: bBeat.state,
        });
      }
    }
    this.stage.addEventListener('pointerdown', (e) => this.down(e));
    window.addEventListener('pointermove', (e) => this.move(e));
    window.addEventListener('pointerup', () => this.up());
  }

  private islandHere(): Island | null {
    if (this.controller.mode !== 'present' || !this.controller.tl.paused()) return null;
    const idx = this.controller.currentBeat();
    return this.islands.find((x) => x.beatIndex === idx) ?? null;
  }

  private handleId(target: EventTarget | null): string | null {
    if (!(target instanceof Element)) return null;
    return target.closest('[data-id]')?.getAttribute('data-id') ?? null;
  }

  private down(e: PointerEvent): void {
    const island = this.islandHere();
    if (!island || this.handleId(e.target) !== island.handle) return;
    this.active = island;
    this.dragging = true;
    this.proxy.t = 0;
    this.stage.style.cursor = 'grabbing';
    e.preventDefault();
  }

  private segment(): { ax: number; ay: number; bx: number; by: number } {
    const island = this.active!;
    const an = island.aState.nodes[island.handle];
    const bn = island.bState.nodes[island.handle];
    if (!an || !bn) throw new Error(`drag island: handle "${island.handle}" missing at an endpoint`);
    const cam = island.aState.camera;
    const toScreen = (x: number, y: number): [number, number] => {
      const r = this.stage.getBoundingClientRect();
      const s = r.width / 1920;
      const sx = 960 + (x - cam.x) * cam.scale;
      const sy = 540 + (y - cam.y) * cam.scale;
      return [r.left + sx * s, r.top + sy * s];
    };
    const [ax, ay] = toScreen(an.x, an.y);
    const [bx, by] = toScreen(bn.x, bn.y);
    return { ax, ay, bx, by };
  }

  private move(e: PointerEvent): void {
    if (!this.dragging) {
      const island = this.islandHere();
      this.stage.style.cursor =
        island && this.handleId(e.target) === island.handle ? 'grab' : '';
      return;
    }
    const s = this.segment();
    const dx = s.bx - s.ax;
    const dy = s.by - s.ay;
    const t = ((e.clientX - s.ax) * dx + (e.clientY - s.ay) * dy) / (dx * dx + dy * dy);
    this.proxy.t = Math.max(0, Math.min(1, t));
    render(interpolate(this.active!.aState, this.active!.bState, this.proxy.t));
  }

  private up(): void {
    if (!this.dragging || !this.active) return;
    this.dragging = false;
    const island = this.active;
    const snap = this.proxy.t > 0.5 ? 1 : 0;
    gsap.to(this.proxy, {
      t: snap,
      duration: 0.4,
      ease: 'power3.out',
      onUpdate: () => render(interpolate(island.aState, island.bState, this.proxy.t)),
      onComplete: () => {
        const state = snap === 1 ? island.bState : island.aState;
        render(state);
        if (snap === 1) {
          const time = this.controller.show.labels[island.bLabel];
          if (time !== undefined) this.controller.tl.time(time, false);
        }
        this.active = null;
      },
    });
    this.stage.style.cursor = '';
  }
}
