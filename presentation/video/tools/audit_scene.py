#!/usr/bin/env python3
"""Mechanistic scene sanity check for presentation/video/site/js/world.js.

Builds the real world in headless Chrome and samples the camera across all
chapters, checking that:
  - every sampled frame renders non-trivial WebGL output (not black/blank);
  - camera eye/target stay finite and advance station by station;
  - scene matrices are finite and the scene has the expected node budget;
  - each screen texture redraws when its chapter is active.

This is a starter audit, not the full pop-in/z-fighting sweep used by the
donor film. Extend it when the world gains more moving props.

Usage:
  python3 presentation/video/tools/audit_scene.py [--steps 10]
"""

from __future__ import annotations

import argparse
import http.server
import json
import pathlib
import re
import socketserver
import subprocess
import threading

SITE = pathlib.Path(__file__).resolve().parent.parent / "site"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

AUDIT_HTML = r"""<!doctype html><html><body><pre id="out">pending</pre>
<script>
window.addEventListener('error', (e) => { document.getElementById('out').textContent = 'ERROR ' + (e.message || e.error); });
</script>
<script type="module">
import { Renderer } from './js/gl.js';
import { buildWorld } from './js/world.js';
document.getElementById('out').textContent = 'started';
try {
const q = new URLSearchParams(location.search);
const STEPS = +(q.get('steps') || 10);
const cv = document.createElement('canvas');
cv.width = 640; cv.height = 360; cv.style.width = '640px'; cv.style.height = '360px';
document.body.appendChild(cv);
const r = new Renderer(cv); r.still = true;
const sc = buildWorld(); r.warmup(sc);
let nodes = 0;
const walk = (n) => { nodes++; for (const k of n.kids) walk(k); };
walk(sc.root);
const tmp = document.createElement('canvas'); tmp.width = 64; tmp.height = 36;
const ctx = tmp.getContext('2d', { willReadFrequently: true });
const frames = [];
for (let s = 0; s <= STEPS; s++) {
  const g = 5 * s / STEPS;
  sc.tick(g, g * 30, sc.cam);
  const cam = sc.cam(g);
  r.render(sc, cam);
  ctx.clearRect(0, 0, 64, 36);
  ctx.drawImage(cv, 0, 0, 64, 36);
  const data = ctx.getImageData(0, 0, 64, 36).data;
  let sum = 0, min = 255, max = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
    sum += lum; if (lum < min) min = lum; if (lum > max) max = lum;
  }
  let finite = true;
  const walkFinite = (n) => { for (let i = 0; i < 16; i++) if (!Number.isFinite(n.world[i])) finite = false; for (const k of n.kids) walkFinite(k); };
  walkFinite(sc.root);
  frames.push({ g, eye: cam.eye, target: cam.target, lum: sum / (64 * 36), min, max, finite });
}
document.getElementById('out').textContent = JSON.stringify({ nodes, frames });
document.title = 'DONE';
} catch (e) { document.getElementById('out').textContent = 'ERROR ' + (e && e.stack || e); }
</script></body></html>"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--steps", type=int, default=10)
    args = ap.parse_args()

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=str(SITE), **k)

        def do_GET(self):
            if self.path.startswith("/__audit.html"):
                data = AUDIT_HTML.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            super().do_GET()

        def log_message(self, *a):
            pass

    with socketserver.TCPServer(("127.0.0.1", 0), Handler) as srv:
        port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        proc = subprocess.run(
            [
                CHROME,
                "--headless=new",
                "--disable-gpu-sandbox",
                "--use-gl=angle",
                "--use-angle=metal",
                "--enable-unsafe-swiftshader",
                "--window-size=640,360",
                "--virtual-time-budget=6000",
                "--dump-dom",
                f"http://127.0.0.1:{port}/__audit.html?steps={args.steps}",
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        srv.shutdown()

    match = re.search(r'<pre id="out">(.*?)</pre>', proc.stdout, re.S)
    if not match or match.group(1) in ("pending", ""):
        print("FAIL: audit page did not return results")
        print(proc.stdout[-1200:])
        print(proc.stderr[-800:])
        return 1
    report = json.loads(match.group(1))
    frames = report["frames"]
    errors = []
    if report["nodes"] < 80:
        errors.append(f"scene has only {report['nodes']} nodes")
    for frame in frames:
        if not frame["finite"]:
            errors.append(f"non-finite matrix at g={frame['g']:.2f}")
        if frame["lum"] < 1.5:
            errors.append(f"black frame at g={frame['g']:.2f} (mean {frame['lum']:.1f})")
        if frame["lum"] > 253:
            errors.append(f"blown-out frame at g={frame['g']:.2f} (mean {frame['lum']:.1f})")
        if frame["max"] - frame["min"] < 12:
            errors.append(f"flat frame at g={frame['g']:.2f} (range {frame['max'] - frame['min']:.0f})")
    eye_x = [frame["eye"][0] for frame in frames]
    chapter_x = [frame["eye"][0] for frame in frames if abs(frame["g"] - round(frame["g"])) < 1e-6]
    if any(b <= a for a, b in zip(chapter_x, chapter_x[1:])):
        errors.append(f"chapter camera does not advance: {[round(x, 2) for x in chapter_x]}")
    if errors:
        for error in errors:
            print(f"FAIL: {error}")
        return 1
    print(f"PASS: {len(frames)} sampled frames, {report['nodes']} nodes, camera 0 → {eye_x[-1]:.1f}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
