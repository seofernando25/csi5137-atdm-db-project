// Plays the chapter timeline inside ONE persistent zero-cut 3D lab (`world.js`).
// Narration is optional: a beat with an empty `audio` field runs on an internal clock,
// so the film can be rehearsed or screenshotted before the voice track exists.
import { Renderer } from './gl.js';
import { buildWorld } from './world.js';

// Exact critically-damped spring step (framerate-independent, zero overshoot).
function spring(x, v, tgt, w, dt) {
  const e = Math.exp(-w * dt), d0 = x - tgt, c2 = v + w * d0;
  return [tgt + (d0 + c2 * dt) * e, (v - w * c2 * dt) * e];
}
function stabilize(st, raw, dt, snap, wEye = 7.5, wTgt = 9.5) {
  if (snap || !st) return { eye: [...raw.eye], target: [...raw.target], fov: raw.fov ?? 38, focusPoint: raw.focusPoint, dof: raw.dof, ve: [0, 0, 0], vt: [0, 0, 0], vf: 0, settled: true };
  let err = 0;
  const eye = [0, 0, 0], ve = [0, 0, 0], target = [0, 0, 0], vt = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    [eye[i], ve[i]] = spring(st.eye[i], st.ve[i], raw.eye[i], wEye, dt);
    [target[i], vt[i]] = spring(st.target[i], st.vt[i], raw.target[i], wTgt, dt);
    err = Math.max(err, Math.abs(eye[i] - raw.eye[i]), Math.abs(ve[i]), Math.abs(target[i] - raw.target[i]), Math.abs(vt[i]));
  }
  const [fov, vf] = spring(st.fov, st.vf, raw.fov ?? 38, wEye, dt);
  err = Math.max(err, Math.abs(fov - (raw.fov ?? 38)), Math.abs(vf));
  return { eye, target, fov, focusPoint: raw.focusPoint, dof: raw.dof, ve, vt, vf, settled: err < 1e-4 };
}

export class Player extends EventTarget {
  constructor(canvas, timeline) {
    super();
    this.r = new Renderer(canvas); this.tl = timeline;
    this.beat = 0; this.gentle = false; this.speed = 1; this.volume = 1; this.muted = true;
    this.paused = true; this.started = false; this.waiting = false;
    this.world = buildWorld();
    this.world.durations.push(...timeline.map((b) => b.duration));
    this.r.warmup(this.world);
    this.qaDuration = this.world.qaDuration || 90.0;
    this.audio = timeline.map((b) => (b.audio ? Object.assign(new Audio(b.audio), { preload: 'auto' }) : null));
    this.simT = 0; // internal clock used by silent beats
    this.pauseAt = null; this.cur = null; this._manualJump = true; this.qa = false; this.qaTime = 0;
    this.audio.forEach((a, i) => {
      if (!a) return;
      // Natural beat-to-beat handoff: autoAdvance keeps the camera gliding with zero cut or snap.
      a.addEventListener('ended', () => this.beat === i && this.go(i + 1, 0, true));
      a.addEventListener('loadedmetadata', () => this._applyAudio(a));
      a.addEventListener('play', () => this._applyAudio(a));
    });
    requestAnimationFrame(this.loop.bind(this));
  }
  get b() { return this.tl[this.beat]; }
  get t() { const a = this.audio[this.beat]; return a ? a.currentTime : Math.min(this.simT, this.b.duration); }
  get audioTotal() { return this.tl.at(-1).start + this.tl.at(-1).duration; }
  get total() { return this.audioTotal + this.qaDuration; }
  get global() { return this.qa ? this.audioTotal + (this.qaTime % this.qaDuration) : this.b.start + this.t; }
  sentenceIndex(t = this.t) { const s = this.b.sentences || []; let k = -1; s.forEach((x, i) => { if (t >= x.t - 0.05) k = i; }); return k; }
  _applyAudio(a) {
    const silent = this.muted || this.volume <= 0;
    a.muted = silent;
    a.volume = silent ? 0 : this.volume;
    a.playbackRate = this.speed;
  }
  setVolume(vol, muted = false) {
    const v = Number.isFinite(vol) ? Math.min(1, Math.max(0, vol)) : 1;
    this.volume = v; this.muted = Boolean(muted);
    this.audio.forEach((a) => a && this._applyAudio(a));
  }
  startQA(offset = 0, snap = false) {
    this.audio.forEach((a) => a && a.pause());
    this.beat = this.tl.length - 1;
    this.started = true; this.paused = false; this.waiting = false;
    this.qa = true; this.qaTime = Math.max(0, offset);
    if (snap) this._manualJump = true;
    this.emit();
  }
  play() {
    this.started = true; this.paused = false; this.pauseAt = null;
    if (!this.qa) { const a = this.audio[this.beat]; if (a) { this._applyAudio(a); a.play(); } }
    this.emit();
  }
  pause() { this.paused = true; if (!this.qa) { const a = this.audio[this.beat]; a && a.pause(); } this.emit(); }
  toggle() { this.paused ? this.play() : this.pause(); }
  go(i, t = 0, autoAdvance = false) {
    this.audio.forEach((a) => a && a.pause());
    if (i >= this.tl.length) {
      this.beat = this.tl.length - 1;
      const a = this.audio[this.beat]; if (a) a.currentTime = this.b.duration;
      this.simT = this.b.duration;
      this.qa = true; this.qaTime = Math.max(0, t);
      this.paused = false; this.waiting = false;
      if (!autoAdvance) this._manualJump = true;
      this.emit('end'); this.emit();
      return;
    }
    this.qa = false; this.beat = Math.max(0, i);
    const a = this.audio[this.beat];
    if (a) a.currentTime = t;
    this.simT = t;
    if (a) this._applyAudio(a);
    this.pauseAt = null;
    if (!autoAdvance) this._manualJump = true;
    if (this.started && !this.paused && a) a.play();
    this.emit();
  }
  seek(g) {
    const clamped = Math.max(0, Math.min(this.total - 0.05, g));
    if (clamped >= this.audioTotal) {
      this.audio.forEach((a) => a && a.pause());
      this.beat = this.tl.length - 1;
      this.qa = true; this.qaTime = clamped - this.audioTotal;
      this._manualJump = true;
      this.emit();
      return;
    }
    const i = this.tl.findIndex((b) => clamped < b.start + b.duration);
    this.go(i < 0 ? this.tl.length - 1 : i, clamped - this.tl[Math.max(i, 0)].start, false);
  }
  next() {
    if (this.qa) { this.qaTime = (this.qaTime + 15) % this.qaDuration; this._manualJump = true; this.emit(); return; }
    const s = this.b.sentences || [], k = this.sentenceIndex(); this.started = true;
    if (k + 1 < s.length && s[k + 1].t < this.b.duration - 0.3) {
      const a = this.audio[this.beat];
      if (a) { a.currentTime = s[k + 1].t - 0.05; this._applyAudio(a); }
      this.simT = s[k + 1].t - 0.05;
      this._manualJump = true;
      if (!this.paused) { if (a) a.play(); }
      else this.paused = false;
    } else {
      this.go(this.beat + 1, 0, false);
      if (this.paused) this.play();
    }
    this.paused = false; this.emit();
  }
  prev() {
    if (this.qa) {
      if (this.qaTime > 5) { this.qaTime = Math.max(0, this.qaTime - 15); this._manualJump = true; this.emit(); }
      else this.go(this.tl.length - 1, 0, false);
      return;
    }
    const s = this.b.sentences || [], k = this.sentenceIndex();
    if (k > 0 && this.t - s[k].t < 1.2) { this._jumpTo(s[k - 1].t - 0.05); }
    else if (k > 0) { this._jumpTo(s[k].t - 0.05); }
    else this.go(this.beat - 1, 0, false);
    this.emit();
  }
  _jumpTo(t) {
    const a = this.audio[this.beat];
    if (a) a.currentTime = t;
    this.simT = t;
    this._manualJump = true;
  }
  setSpeed(v) { this.speed = v; this.audio.forEach((a) => a && (a.playbackRate = v)); this.emit(); }
  emit(type = 'state') { this.dispatchEvent(new Event(type)); }
  loop(now) {
    requestAnimationFrame(this.loop.bind(this));
    const dt = Math.min(0.05, Math.max(0, (now - (this.lastMs ?? now)) / 1000));
    this.lastMs = now;
    if (this.qa) {
      const still = this.paused;
      this.r.still = still;
      if (!still) this.qaTime += dt * this.speed;
      const snap = this._manualJump;
      this._manualJump = false;
      const q = (this.qaTime / this.qaDuration) % 1;
      const sc = this.world;
      const rawCam = sc.qaCam(q), camFn = (qq) => sc.qaCam(qq);
      this.camS = stabilize(this.camS, rawCam, dt, snap, 4.2, 5.2);
      const cam = { ...rawCam, eye: this.camS.eye, target: this.camS.target, fov: this.camS.fov, focusPoint: this.camS.focusPoint, dof: 5.5 };
      try { sc.qaTick(q, this.qaTime, camFn); this.r.render(sc, cam); } catch (e) { console.error('qa', e); }
      return;
    }
    const a = this.audio[this.beat];
    if (!a && !this.paused && !this.waiting) {
      this.simT += dt * this.speed;
      if (this.simT >= this.b.duration - 0.02) { this.go(this.beat + 1, 0, true); return; }
    }
    const t = this.t;
    if (!this.paused && this.gentle) {
      const s = this.b.sentences || [], k = this.sentenceIndex();
      if (k >= 0 && s[k].e !== undefined && t >= s[k].e + 0.15 && k < s.length - 1 && this.pauseAt !== k) {
        this.pauseAt = k; if (a) a.pause(); this.waiting = true; this.emit();
      }
    }
    const still = this.paused || this.waiting;
    this.r.still = still;
    const beatChanged = this.tsBeat !== undefined && this.tsBeat !== this.beat;
    const jumped = this.ts === undefined || this._manualJump || (!beatChanged && Math.abs(this.ts - t) > 0.35);
    const scrubbed = still && this.ts !== undefined && Math.abs(this.ts - t) > 1e-4;
    this.ts = still || jumped || beatChanged ? t : Math.max(this.ts, this.ts + dt * this.speed + (Math.abs(t - this.ts) > 0.08 ? (t - this.ts) * Math.min(1, dt * 2.5) : 0));
    this.tsBeat = this.beat;
    const snap = jumped || scrubbed;
    this._manualJump = false;

    const ts = Math.max(0, Math.min(this.b.duration, this.ts));
    const u = Math.min(0.9999, ts / Math.max(0.01, this.b.duration));
    const g = this.beat + u; // continuous global chapter progress in [0, N]
    const globalSec = this.b.start + ts;

    const sig = `${g.toFixed(5)}:${this.r.canvas.clientWidth}x${this.r.canvas.clientHeight}`;
    if (still && !snap && this.camS?.settled && this.lastSig === sig) return;

    const sc = this.world;
    const rawCam = sc.cam(g), camFn = (gg) => sc.cam(gg);
    this.camS = stabilize(this.camS, rawCam, dt, snap);
    const cam = { ...rawCam, eye: this.camS.eye, target: this.camS.target, fov: this.camS.fov, focusPoint: this.camS.focusPoint };
    try { sc.tick(g, globalSec, camFn); this.r.render(sc, cam); this.lastSig = sig; } catch (e) { console.error('world', e); }
    this.cur = { key: `${this.b.beat}:0`, u, g };
  }
  resume() { this.waiting = false; const a = this.audio[this.beat]; if (!this.qa && a) { this._applyAudio(a); a.play(); } this.emit(); }
}
