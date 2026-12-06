// Page-side pop detector (runs inside evaluate). Verbatim port of the former
// tests/pops.spec.ts page callback: steps the master timeline in 1/60 s
// increments and compares effective opacity, visible area and centre per element.

(opts) => {
  const th = window.__theater;
  const beats = th.beats();
  const beatAt = (t) => {
    let b = beats[0];
    for (const x of beats) if (x.end <= t + 0.02) b = x;
    return b;
  };
  const step = 1 / 60;
  const times = [];
  if (!opts.reverse) for (let t = opts.start; t <= opts.end + 1e-9; t += step) times.push(Math.min(t, opts.end));
  else for (let t = opts.end; t >= opts.start - 1e-9; t -= step) times.push(Math.max(t, opts.start));

  const collect = () => {
    const stage = document.getElementById('stage');
    const sr = stage.getBoundingClientRect();
    const map = new Map();
    document.querySelectorAll('#world [data-id], #chrome [data-id]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      let opacity = 1;
      let cur = el;
      while (cur && cur.id !== 'viewport') {
        opacity *= Number(getComputedStyle(cur).opacity || '1');
        cur = cur.parentElement;
      }
      const reveal = Number(el.dataset.reveal ?? '1');
      const iw = Math.max(0, Math.min(r.right, sr.right) - Math.max(r.left, sr.left));
      const ih = Math.max(0, Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top));
      const full = iw * ih;
      const cs = getComputedStyle(el);
      map.set(el.dataset.id ?? '?', {
        opacity,
        area: full * reveal,
        full,
        // Visible fraction of the on-stage part. Below 2% the element is fully
        // clipped (reveal 0) or off-stage: effectively invisible, so opacity /
        // position comparisons against it are meaningless.
        frac: full > 1 ? reveal : 0,
        cx: (r.left + r.right) / 2 - sr.left,
        cy: (r.top + r.bottom) / 2 - sr.top,
        display: cs.display,
        visibility: cs.visibility,
        w: r.width,
        h: r.height,
      });
    });
    return map;
  };

  // Land exactly on a beat state before stepping, so a mid-show range starts clean.
  const anchor = beatAt(opts.reverse ? opts.end : opts.start);
  th.seek(opts.reverse ? opts.end : opts.start);
  // Only anchor when the range starts on a settled beat; inside the opening
  // beat's own build the stage is still blank paper.
  const anchorT = opts.reverse ? opts.end : opts.start;
  if (anchorT >= anchor.end - 0.02 && anchor.end > 0) th.renderBeat(anchor.label);

  const offenders = [];
  let prev = collect();
  let prevCam = th.camera();
  for (const t of times) {
    th.seek(t);
    const cur = collect();
    const cam = th.camera();
    const camMoving = cam !== prevCam;
    for (const [id, c] of cur) {
      const p = prev.get(id);
      if (!p) {
        if (c.opacity > 0.25 && c.area > 24 * 24) {
          offenders.push(`${t.toFixed(3)} ${id} inserted`);
        }
        continue;
      }
      if (Math.abs(c.opacity - p.opacity) > 0.25 && Math.min(c.w, c.h) >= 24) {
        // An opacity step is only a pop if the element was actually visible on
        // both sides; entrances/exits govern visibility via reveal.
        if (Math.min(c.frac, p.frac) > 0.02) {
          offenders.push(`${t.toFixed(3)} ${id} opacity ${p.opacity.toFixed(2)}->${c.opacity.toFixed(2)}`);
        }
      }
      if (p.full > 1 && c.full > 1) {
        const pr = p.area / p.full;
        const cr = c.area / c.full;
        if ((pr < 0.02 && cr > 0.3) || (pr > 0.3 && cr < 0.02)) {
          offenders.push(`${t.toFixed(3)} ${id} area ${(pr * 100).toFixed(0)}%->${(cr * 100).toFixed(0)}%`);
        }
      }
      if (!camMoving && Math.hypot(c.cx - p.cx, c.cy - p.cy) > 120) {
        // Position jumps only count for elements visible on both sides; recipe
        // endpoints rest off-stage, which has no defined centre.
        if (Math.min(c.frac, p.frac) > 0.02 && c.area > 1 && p.area > 1) {
          offenders.push(`${t.toFixed(3)} ${id} moved ${Math.hypot(c.cx - p.cx, c.cy - p.cy).toFixed(0)}px`);
        }
      }
      if (c.display !== p.display || c.visibility !== p.visibility) {
        offenders.push(`${t.toFixed(3)} ${id} display/visibility ${p.display}/${p.visibility}->${c.display}/${c.visibility}`);
      }
    }
    for (const [id, p] of prev) {
      if (!cur.has(id) && p.area > 0) offenders.push(`${t.toFixed(3)} ${id} removed`);
    }
    prev = cur;
    prevCam = cam;
    if (offenders.length >= 10) break;
  }
  return offenders;
};
