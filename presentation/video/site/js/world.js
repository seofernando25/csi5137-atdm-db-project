// Persistent zero-cut WebGL2 lab for the CSI 5137 film.
// Six stations along one corridor: opening, CODDTest, DDLCheck, Radar, WriteCheck/Troc, synthesis.
// Everything is procedural (no GLB assets); screens are live 2D canvases used as textures.
import { Node } from './node.js';
import { boxGeom, cylGeom, planeGeom } from './geom.js';
import { clamp, smooth, lerp } from './math.js';

const X = [0, 3.7, 7.4, 11.1, 14.8, 18.5]; // station centres
const STATIONS = [
  { kicker: 'THE PROBLEM', title: 'A wrong answer can look normal', line: 'No answer key — so compare two executions.' },
  { kicker: 'CODDTEST · #111241', title: 'Evaluate. Substitute. Compare.', line: 'The folded value is 1; the subquery is empty.' },
  { kicker: 'DDLCHECK · #114904', title: 'Schema history is behaviour.', line: 'The foreign key still points at the old name.' },
  { kicker: 'RADAR · #110125', title: 'Metadata is not data.', line: 'Same rows, different metadata, different answer.' },
  { kicker: 'WRITECHECK / TROC · #104833', title: 'Compare schedules, not guesses.', line: "Troc's MVCC oracle, not a WriteCheck rerun." },
  { kicker: 'SYNTHESIS', title: 'Four bugs. One pattern.', line: 'A second execution is the answer key.' },
];
const COLORS = {
  garnet: [0.54, 0.08, 0.20, 1], garnetDim: [0.30, 0.04, 0.11, 1],
  gold: [0.91, 0.69, 0.29, 1], green: [0.22, 0.78, 0.46, 1], blue: [0.30, 0.56, 0.86, 1],
  charcoal: [0.10, 0.10, 0.11, 1], slate: [0.17, 0.18, 0.20, 1], steel: [0.38, 0.39, 0.42, 1],
  walnut: [0.28, 0.17, 0.13, 1], paper: [0.93, 0.90, 0.84, 1], ink: [0.06, 0.06, 0.08, 1],
};
const SANS = '"Space Grotesk", "Avenir Next", Helvetica, Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';

function solid(mesh, color, opts = {}) {
  const n = new Node(mesh, color);
  n.mat = opts.mat || [0.85, 0, 0];
  Object.assign(n, opts);
  return n;
}
function surface(mesh, canvas, opts = {}) {
  const n = solid(mesh, opts.tint || [1, 1, 1, 1], { mat: opts.mat || [0.55, 0, 0.32], mode: 1, tex: canvas, shadow: opts.shadow ?? false });
  return n;
}
function labelCanvas(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  return cv;
}
function screenCanvas(draw) {
  const cv = document.createElement('canvas');
  cv.width = 640; cv.height = 360;
  cv._dynamic = true;
  cv._draw = draw;
  cv.getContext('2d').fillStyle = '#0b0e13';
  cv.getContext('2d').fillRect(0, 0, 640, 360);
  cv._dirty = true;
  return cv;
}
function bg(ctx, w, h, kicker, title) {
  ctx.fillStyle = '#0b0e13'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#8a1538'; ctx.fillRect(0, 0, w, 8);
  ctx.fillStyle = '#e8b04b'; ctx.fillRect(24, 30, 4, 18);
  ctx.fillStyle = '#e8b04b'; ctx.font = `700 14px ${MONO}`;
  ctx.fillText(kicker.toUpperCase(), 38, 44);
  ctx.fillStyle = '#f3efe6'; ctx.font = `700 27px ${SANS}`;
  ctx.fillText(title, 24, 82);
  ctx.strokeStyle = 'rgba(232,176,75,.35)'; ctx.beginPath(); ctx.moveTo(24, 96); ctx.lineTo(w - 24, 96); ctx.stroke();
}
function code(ctx, lines, x, y, lh = 26, size = 18) {
  ctx.textAlign = 'left';
  lines.forEach((ln, i) => {
    const [text, tone] = Array.isArray(ln) ? ln : [ln, 'ink'];
    ctx.fillStyle = { ink: '#e7e2d6', dim: '#9aa0a8', ok: '#65d68b', bad: '#ff7a7a', gold: '#e8b04b', garnet: '#ff9db0' }[tone] || '#e7e2d6';
    ctx.font = `${i === 0 ? '700' : '500'} ${size}px ${MONO}`;
    ctx.fillText(text, x, y + i * lh);
  });
}
function cursor(ctx, x, y, t) {
  if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#e8b04b'; ctx.fillRect(x, y - 16, 10, 18); }
}

function drawStation(ctx, w, h, i, t) {
  if (i === 0) {
    bg(ctx, w, h, 'ATDM // CSI 5137', 'Testing without an answer key');
    code(ctx, [
      ['group 12  ·  fernando · saatvik · haekwon', 'dim'],
      ['mysql 8.0.32', 'ink'],
      ['', 'ink'],
      ['coddtest   #111241   PASS', 'ok'],
      ['ddlcheck   #114904   PASS', 'ok'],
      ['radar      #110125   PASS', 'ok'],
      ['writecheck #104833   PASS', 'ok'],
    ], 24, 136, 27, 18);
    ctx.fillStyle = '#e8b04b'; ctx.font = `700 30px ${MONO}`;
    ctx.fillText('4 / 4', 452, 322);
    cursor(ctx, 24, 342, t);
  } else if (i === 1) {
    bg(ctx, w, h, 'CODDTEST · MYSQL #111241', 'Evaluate, substitute, compare');
    code(ctx, [
      ['SELECT COUNT(*) FROM t0', 'dim'],
      ['  WHERE c0 IN (SELECT 1);', 'dim'],
      ['', 'ink'],
      ['folded     = 1', 'ok'],
      ['constant   = 1', 'ok'],
      ['subquery   = <empty>', 'bad'],
      ['', 'ink'],
      ['equivalent value · different answer', 'gold'],
    ], 24, 134, 26, 17);
    cursor(ctx, 24, 342, t);
  } else if (i === 2) {
    bg(ctx, w, h, 'DDLCHECK · MYSQL #114904', 'The old name survives');
    code(ctx, [
      ['CREATE t0;  CREATE t1 FK -> t0;', 'dim'],
      ['RENAME t0 TO t2;', 'dim'],
      ['', 'ink'],
      ['visible FK      -> t2', 'ok'],
      ['INSERT (valid)  -> ERROR 1452', 'bad'],
      ['message         -> references t0', 'bad'],
      ['', 'ink'],
      ['same final schema, direct: INSERT ok', 'gold'],
    ], 24, 134, 26, 16.5);
    cursor(ctx, 24, 342, t);
  } else if (i === 3) {
    bg(ctx, w, h, 'RADAR · MYSQL #110125', 'Metadata is not data');
    code(ctx, [
      ['indexed copy   { c0: 1 }', 'dim'],
      ['raw copy       { c0: 1 }', 'dim'],
      ['', 'ink'],
      ["WHERE IFNULL(-1123870957,'') IN (c0)", 'ink'],
      ['', 'ink'],
      ['indexed  -> 1', 'ok'],
      ['raw      -> 0', 'bad'],
      ['', 'ink'],
      ['same rows · different metadata', 'gold'],
    ], 24, 134, 26, 16.5);
    cursor(ctx, 24, 342, t);
  } else if (i === 4) {
    bg(ctx, w, h, 'WRITECHECK / TROC · MYSQL #104833', 'The write depends on a read');
    code(ctx, [
      ['T1  UPDATE a SET b=0 WHERE b<3;', 'garnet'],
      ['T2  UPDATE a SET b=b+1 WHERE b<3;', 'blue'],
      ['', 'ink'],
      ['serial reference  -> 3 rows', 'ok'],
      ['concurrent replay -> 2 rows', 'bad'],
      ['', 'ink'],
      ['Troc MVCC oracle · not WriteCheck itself', 'gold'],
    ], 24, 134, 27, 16);
    cursor(ctx, 24, 342, t);
  } else {
    bg(ctx, w, h, 'SYNTHESIS', 'A second execution is the answer key');
    code(ctx, [
      ['coddtest_111241.sh   PASS', 'ok'],
      ['ddlcheck_114904.sh   PASS', 'ok'],
      ['radar_110125.sh      PASS', 'ok'],
      ['writecheck_104833.sh PASS', 'ok'],
      ['', 'ink'],
      ['PASS: 4/4 representative MySQL bugs', 'gold'],
      ['reproduced on MySQL 8.0.32.', 'gold'],
    ], 24, 138, 27, 17);
    cursor(ctx, 24, 342, t);
  }
}

function drawBoard(number, meta) {
  return labelCanvas(768, 320, (c, w, h) => {
    c.fillStyle = '#0e1116'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#8a1538'; c.fillRect(0, 0, w, 10);
    c.fillStyle = 'rgba(232,176,75,.9)'; c.font = `700 17px ${MONO}`;
    c.fillText(`STATION ${String(number + 1).padStart(2, '0')}`, 34, 52);
    c.fillStyle = '#f3efe6'; c.font = `700 30px ${SANS}`;
    c.fillText(meta.kicker.toUpperCase(), 34, 98);
    c.fillStyle = 'rgba(138,21,56,.55)'; c.font = `700 150px ${SANS}`;
    c.textAlign = 'right'; c.fillText(String(number + 1).padStart(2, '0'), w - 32, h - 16);
    c.textAlign = 'left';
  });
}

function miniLabel(text, tone = '#f3efe6') {
  return labelCanvas(256, 96, (c, w, h) => {
    c.fillStyle = 'rgba(10,12,16,.92)'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(232,176,75,.45)'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
    c.fillStyle = tone; c.font = `700 40px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2 + 2);
  });
}

export function buildWorld() {
  const root = new Node();
  const screens = [];
  const leds = [];
  const movers = [];

  const floor = solid(boxGeom(30, 0.08, 6.2), COLORS.charcoal, { mat: [0.95, 0, 0] });
  floor.pos = [9.25, -0.04, 0.2];
  root.add(floor);
  const runner = solid(boxGeom(28.4, 0.012, 0.10), COLORS.garnetDim, { mat: [0.7, 0, 0] });
  runner.pos = [9.25, 0.006, 1.62];
  root.add(runner);

  for (let i = 0; i < X.length; i++) {
    const x = X[i];

    // Bay wall, slats and rail.
    const wall = solid(boxGeom(3.7, 3.5, 0.10), [0.12, 0.125, 0.14, 1], { mat: [0.9, 0, 0] });
    wall.pos = [x, 1.75, -1.62];
    root.add(wall);
    for (let s = -2; s <= 2; s++) {
      const slat = solid(boxGeom(0.055, 3.3, 0.055), [0.17, 0.175, 0.19, 1], { mat: [0.6, 0.25, 0] });
      slat.pos = [x + s * 0.62, 1.7, -1.54];
      root.add(slat);
    }
    const rail = solid(boxGeom(3.7, 0.07, 0.14), COLORS.steel, { mat: [0.32, 0.85, 0] });
    rail.pos = [x, 3.43, -1.52];
    root.add(rail);

    // Station board on the wall.
    const board = surface(planeGeom(), drawBoard(i, STATIONS[i]), { mat: [0.75, 0, 0.10] });
    board.pos = [x, 1.85, -1.47];
    board.scale = [2.15, 0.60, 1];
    root.add(board);

    // Pad, bench and monitor.
    const pad = solid(boxGeom(3.25, 0.035, 3.4), [0.145, 0.15, 0.17, 1], { mat: [0.92, 0, 0] });
    pad.pos = [x, 0.018, 0.30];
    root.add(pad);
    const edge = solid(boxGeom(3.25, 0.010, 0.06), COLORS.garnet, { mat: [0.65, 0, 0] });
    edge.pos = [x, 0.041, 1.98];
    root.add(edge);

    const bench = solid(boxGeom(2.5, 0.70, 1.0), [0.14, 0.13, 0.14, 1], { mat: [0.8, 0, 0] });
    bench.pos = [x, 0.37, 0.0];
    root.add(bench);
    const top = solid(boxGeom(2.62, 0.075, 1.12), [0.31, 0.20, 0.16, 1], { mat: [0.52, 0, 0] });
    top.pos = [x, 0.755, 0.0];
    root.add(top);

    const stand = solid(cylGeom(0.055, 0.22, 18), COLORS.steel, { mat: [0.35, 0.75, 0] });
    stand.pos = [x, 0.90, -0.16];
    root.add(stand);
    const foot = solid(boxGeom(0.46, 0.03, 0.32), COLORS.steel, { mat: [0.4, 0.7, 0] });
    foot.pos = [x, 0.80, -0.16];
    root.add(foot);
    const bezel = solid(boxGeom(1.34, 0.80, 0.075), [0.06, 0.06, 0.07, 1], { mat: [0.42, 0.25, 0] });
    bezel.pos = [x, 1.31, -0.22];
    root.add(bezel);
    const scr = surface(planeGeom(), screenCanvas((c, t2) => drawStation(c, 640, 360, i, t2)), { mat: [0.55, 0, 0.38] });
    scr.pos = [x, 1.31, -0.181];
    scr.scale = [1.22, 0.685, 1];
    root.add(scr);
    screens.push({ node: scr, tex: scr.tex, last: -1, draw: scr.tex._draw });

    // Station-specific desk props.
    if (i === 0) {
      const tower = solid(boxGeom(0.34, 0.62, 0.34), [0.11, 0.11, 0.125, 1], { mat: [0.55, 0.35, 0] });
      tower.pos = [x + 0.78, 1.11, 0.04];
      root.add(tower);
      for (let k = 0; k < 4; k++) {
        const led = solid(boxGeom(0.032, 0.032, 0.02), COLORS.green, { mat: [0.3, 0, 1.1] });
        led.pos = [x + 0.78 - 0.10 + (k % 2) * 0.20, 1.31 - Math.floor(k / 2) * 0.10, 0.22];
        root.add(led);
        leds.push({ node: led, phase: k * 1.7, base: k === 3 ? COLORS.gold : COLORS.green });
      }
    }
    if (i === 1) {
      for (let k = 0; k < 3; k++) {
        const slab = solid(boxGeom(0.46, 0.055, 0.32), k === 2 ? COLORS.garnet : [0.24, 0.25, 0.27, 1], { mat: [0.6, 0.1, 0] });
        slab.pos = [x + 0.68, 0.82 + k * 0.13, 0.10];
        root.add(slab);
        const tag = surface(planeGeom(), miniLabel(['1', '1', '∅'][k], k === 2 ? '#ff9db0' : '#f3efe6'), { mat: [0.8, 0, 0.5] });
        tag.pos = [x + 0.68, 0.82 + k * 0.13, 0.265];
        tag.scale = [0.20, 0.075, 1];
        root.add(tag);
      }
    }
    if (i === 2) {
      for (let k = 0; k < 3; k++) {
        const cube = solid(boxGeom(0.24, 0.24, 0.24), k === 0 ? COLORS.garnet : [0.22, 0.23, 0.25, 1], { mat: [0.55, 0.15, 0] });
        cube.pos = [x + 0.42 + k * 0.32, 0.90, 0.10];
        cube.rot = [0, 0.2 - k * 0.2, 0, 1];
        root.add(cube);
        const tag = surface(planeGeom(), miniLabel(['t0', 't1', 't2'][k], k === 2 ? '#ff9db0' : '#f3efe6'), { mat: [0.8, 0, 0.5] });
        tag.pos = [x + 0.42 + k * 0.32, 1.06, 0.10];
        tag.scale = [0.22, 0.082, 1];
        root.add(tag);
      }
    }
    if (i === 3) {
      for (let k = 0; k < 2; k++) {
        const can = solid(cylGeom(0.15, 0.30, 24), k ? [0.22, 0.23, 0.25, 1] : COLORS.gold, { mat: [0.45, 0.55, 0] });
        can.pos = [x + 0.62 + k * 0.34, 0.94, 0.10];
        root.add(can);
        const tag = surface(planeGeom(), miniLabel(k ? 'raw' : 'idx', '#f3efe6'), { mat: [0.8, 0, 0.5] });
        tag.pos = [x + 0.62 + k * 0.34, 1.13, 0.10];
        tag.scale = [0.24, 0.09, 1];
        root.add(tag);
      }
    }
    if (i === 4) {
      for (let k = 0; k < 2; k++) {
        const rail = solid(boxGeom(1.15, 0.035, 0.10), [0.26, 0.27, 0.30, 1], { mat: [0.5, 0.4, 0] });
        rail.pos = [x + 0.68, 0.815 + k * 0.18, 0.12];
        root.add(rail);
        const token = solid(boxGeom(0.20, 0.13, 0.13), k ? COLORS.blue : COLORS.garnet, { mat: [0.5, 0.15, 0.12] });
        token.pos = [x + 0.40, 0.88 + k * 0.18, 0.12];
        root.add(token);
        movers.push({ node: token, x, base: x + 0.34, lane: k });
      }
    }
    if (i === 5) {
      for (let k = 0; k < 4; k++) {
        const pillar = solid(boxGeom(0.10, 0.34 + k * 0.02, 0.10), [0.20, 0.21, 0.23, 1], { mat: [0.6, 0.2, 0] });
        pillar.pos = [x + 0.44 + k * 0.19, 0.94 + k * 0.01, 0.08];
        root.add(pillar);
        const cap = solid(boxGeom(0.10, 0.035, 0.10), COLORS.green, { mat: [0.3, 0, 1.0] });
        cap.pos = [x + 0.44 + k * 0.19, 1.115 + k * 0.01, 0.08];
        root.add(cap);
        leds.push({ node: cap, phase: k * 0.8, base: COLORS.green });
      }
    }
  }

  // Ceiling light rails and vertical wall accents between bays.
  for (let i = 0; i < X.length; i++) {
    const lamp = solid(boxGeom(2.4, 0.05, 0.14), [0.95, 0.93, 0.87, 1], { mat: [0.5, 0, 0.55] });
    lamp.pos = [X[i], 3.56, 0.10];
    root.add(lamp);
  }
  for (let i = 0; i < X.length - 1; i++) {
    const strip = solid(boxGeom(0.035, 2.9, 0.035), [0.91, 0.69, 0.29, 1], { mat: [0.4, 0, 0.75] });
    strip.pos = [X[i] + 1.85, 1.65, -1.50];
    root.add(strip);
  }

  const anchors = X.map((x) => ({
    eye: [x + 0.02, 1.42, 2.30],
    target: [x, 1.14, -0.20],
    fov: 33,
    focusPoint: [x, 1.22, -0.18],
    dof: 3.6,
  }));

  const durations = [];
  function cam(g) {
    const n = X.length;
    const gi = clamp(g, 0, n - 1);
    const i = Math.min(n - 2, Math.floor(gi));
    const u = clamp(gi - i, 0, 1);
    const local = u * (durations[i] || 120);
    const tr = smooth((local - ((durations[i] || 120) - 6)) / 6);
    const A = anchors[i], B = anchors[i + 1];
    const eye = [lerp(A.eye[0], B.eye[0], tr), lerp(A.eye[1], B.eye[1], tr), lerp(A.eye[2], B.eye[2], tr)];
    const target = [lerp(A.target[0], B.target[0], tr), lerp(A.target[1], B.target[1], tr), lerp(A.target[2], B.target[2], tr)];
    const focusPoint = [lerp(A.focusPoint[0], B.focusPoint[0], tr), lerp(A.focusPoint[1], B.focusPoint[1], tr), lerp(A.focusPoint[2], B.focusPoint[2], tr)];
    // Settled stations breathe slightly; the opening pushes in from further back.
    eye[0] += 0.055 * Math.sin(gi * 2.1);
    target[0] += 0.025 * Math.sin(gi * 1.7 + 0.8);
    if (i === 0) eye[2] += 0.55 * (1 - smooth(Math.min(1, u * 2.4)));
    if (gi >= n - 1) eye[2] += 0.30 * smooth(Math.min(1, (g - (n - 1)) * 3));
    return { eye, target, fov: lerp(A.fov, B.fov, tr), focusPoint, dof: lerp(A.dof, B.dof, tr) };
  }

  function refreshScreens(g, t, force = false) {
    for (let i = 0; i < screens.length; i++) {
      const near = Math.abs(g - i) < 1.15 || force;
      if (!near) continue;
      const s = screens[i];
      if (!force && t - s.last < 0.12) continue;
      s.last = t;
      const ctx = s.tex.getContext('2d');
      s.draw(ctx, 640, 360, t);
      s.tex._dirty = true;
    }
  }

  function animate(t) {
    for (const l of leds) {
      const on = 0.55 + 0.45 * Math.sin(t * 2.2 + l.phase);
      l.node.color = [l.base[0] * on, l.base[1] * on, l.base[2] * on, 1];
      l.node.mat = [0.3, 0, 0.5 + on];
    }
    for (const m of movers) {
      const p = (Math.sin(t * 0.9 + m.lane * 2.4) * 0.5 + 0.5);
      m.node.pos = [m.base + p * 0.42, m.node.pos[1], m.node.pos[2]];
    }
  }

  function tick(g, t) {
    refreshScreens(g, t);
    animate(t);
    const gi = clamp(g, 0, X.length - 1);
    const i = Math.min(X.length - 2, Math.floor(gi));
    const u = clamp(gi - i, 0, 1);
    const local = u * (durations[i] || 120);
    const tr = smooth((local - ((durations[i] || 120) - 6)) / 6);
    scene.shadowCenter = [lerp(X[i], X[i + 1], tr), 0.2, -0.2];
  }

  function qaCam(q) {
    const a = q * Math.PI * 2, x = X[X.length - 1];
    return {
      eye: [x + 2.0 * Math.cos(a), 1.42 + 0.10 * Math.sin(a * 2), 1.25 + 1.0 * Math.sin(a)],
      target: [x, 1.15, -0.22], focusPoint: [x, 1.22, -0.18], fov: 36, dof: 4.2,
    };
  }
  function qaTick(q, t) {
    refreshScreens(X.length - 1 + 0.5, t, true);
    animate(t);
    scene.shadowCenter = [X[X.length - 1], 0.2, -0.2];
  }

  const scene = {
    root,
    sun: [-0.35, 0.86, 0.42],
    sunCol: [1.75, 1.55, 1.30],
    sky: [0.28, 0.30, 0.36],
    ground: [0.085, 0.075, 0.085],
    bg: [0.045, 0.05, 0.06],
    fog: 0.045,
    fx: { dof: 3.6, vignette: 0.86 },
    shadowCenter: [0, 0.2, -0.2],
    shadowRadius: 3.4,
    qaDuration: 90,
    durations, cam, tick, qaCam, qaTick,
    stations: STATIONS,
    screenX: X,
  };
  return scene;
}
