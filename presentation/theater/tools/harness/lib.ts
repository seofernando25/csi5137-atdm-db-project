// Shared Bun.WebView harness: dev-server lifecycle, view boot, beat helpers,
// snapshot comparison. Replaces tests/helpers.ts + playwright.config.ts.

export interface BuiltBeat {
  label: string;
  scene: string;
  begin: number;
  end: number;
  holdEnd: number;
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

export type Backend = 'webkit' | 'chrome';

export function backend(): Backend {
  return process.env.BACKEND === 'chrome' ? 'chrome' : 'webkit';
}

export function port(): number {
  return Number(process.env.PORT ?? '5199');
}

export function selectedScenes(): string[] | undefined {
  const raw = process.env.SCENES;
  if (!raw) return undefined;
  const out = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return out.length ? out : undefined;
}

export function startUrl(): string {
  return `http://localhost:${port()}/`;
}

/** Start the Vite dev server unless something already answers on the port. */
export async function ensureServer(): Promise<() => void> {
  const url = `http://localhost:${port()}/`;
  try {
    const res = await fetch(url);
    if (res.ok) return () => undefined;
  } catch {
    // Nothing listening; spawn it below.
  }
  const child = Bun.spawn(['bun', 'run', 'dev', '--', '--port', String(port()), '--strictPort'], {
    cwd: import.meta.dir + '/../..',
    stdout: 'ignore',
    stderr: 'ignore',
  });
  for (let i = 0; i < 150; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) break;
    } catch {
      // Not up yet.
    }
    await Bun.sleep(200);
  }
  return () => child.kill();
}

export async function openView(width: number, height: number): Promise<Bun.WebView> {
  const view = new Bun.WebView({
    width,
    height,
    backend: backend() === 'chrome' ? { type: 'chrome', url: false } : 'webkit',
  });
  await view.navigate(startUrl());
  return view;
}

/** Wait for boot (fonts ready, world built, stage faded in), then freeze film mode. */
export async function waitReady(view: Bun.WebView): Promise<void> {
  const deadline = Date.now() + 30_000;
  for (;;) {
    const ok = await view.evaluate(
      `(() => {
        const stage = document.getElementById('stage');
        return !!window.__theater && !!stage && Number(getComputedStyle(stage).opacity) >= 0.9999;
      })()`,
    );
    if (ok === true) break;
    if (Date.now() > deadline) throw new Error('waitReady: __theater never became ready');
    await Bun.sleep(200);
  }
  await view.evaluate(`(() => { window.__theater.setMode('present'); window.__theater.seek(0); })()`);
}

export async function getBeats(view: Bun.WebView): Promise<BuiltBeat[]> {
  return (await view.evaluate(`window.__theater.beats()`)) as BuiltBeat[];
}

export function beatsFor(beats: BuiltBeat[]): BuiltBeat[] {
  const scenes = selectedScenes();
  return scenes ? beats.filter((b) => scenes.includes(b.scene)) : beats;
}

export function rangeFor(beats: BuiltBeat[]): { start: number; end: number } {
  const scenes = selectedScenes();
  const picked = scenes ? beats.filter((b) => scenes.includes(b.scene)) : beats;
  const first = picked[0];
  const last = picked[picked.length - 1];
  if (!first || !last) {
    throw new Error(`no beats for SCENES=${scenes?.join(',') ?? '(all)'}`);
  }
  return { start: first.begin, end: last.holdEnd };
}

export async function snapshot(view: Bun.WebView): Promise<Snap[]> {
  return (await view.evaluate(`window.__theater.snapshot()`)) as Snap[];
}

export async function seek(view: Bun.WebView, t: number): Promise<void> {
  await view.evaluate(`window.__theater.seek(${JSON.stringify(t)})`);
}

export async function renderBeat(view: Bun.WebView, label: string): Promise<Snap[]> {
  return (await view.evaluate(
    `(() => { window.__theater.renderBeat(${JSON.stringify(label)}); return window.__theater.snapshot(); })()`,
  )) as Snap[];
}

export function compareSnaps(a: Snap[], b: Snap[], tol = 0.5): string[] {
  const problems: string[] = [];
  const mb = new Map(b.map((s) => [s.id, s]));
  const onStage = (s: Snap): boolean =>
    s.x + s.w > 0 && s.x < 1920 && s.y + s.h > 0 && s.y < 1080;
  const visible = (s: Snap): boolean => s.opacity > 0.01 && s.reveal > 0.005 && onStage(s);
  for (const s of a) {
    if (!visible(s)) continue;
    const o = mb.get(s.id);
    if (!o) {
      problems.push(`${s.id}: missing on the other side`);
      continue;
    }
    if (Math.abs(s.x - o.x) > tol || Math.abs(s.y - o.y) > tol) {
      problems.push(`${s.id}: position ${s.x},${s.y} vs ${o.x},${o.y}`);
    }
    if (Math.abs(s.opacity - o.opacity) > 0.01) {
      problems.push(`${s.id}: opacity ${s.opacity} vs ${o.opacity}`);
    }
    if (s.text !== o.text) problems.push(`${s.id}: text "${s.text}" vs "${o.text}"`);
    if (s.display !== o.display || s.visibility !== o.visibility) {
      problems.push(`${s.id}: display/visibility ${s.display}/${s.visibility} vs ${o.display}/${o.visibility}`);
    }
  }
  for (const s of b) {
    if (visible(s) && !a.some((x) => x.id === s.id)) {
      problems.push(`${s.id}: unexpectedly visible`);
    }
  }
  return problems;
}

export function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
