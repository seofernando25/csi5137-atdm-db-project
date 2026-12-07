// Dev server with hot reload:  node tools/dev.mjs [port]
// Serves site/ and pushes js/css/html/data changes over SSE; the page keeps its position.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, watch } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sync } from './sync.mjs';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '../site');
const port = +process.argv[2] || 8765;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.m4a': 'audio/mp4', '.png': 'image/png', '.svg': 'image/svg+xml' };
const clients = new Set();
const send = (kind, file) => clients.forEach((client) => client.write(`data: ${JSON.stringify({ kind, file })}\n\n`));
const DEV = `<script type="module">
const es = new EventSource('/__dev'), P = () => window.__p;
es.onmessage = (m) => { const { kind, file } = JSON.parse(m.data), p = P(); console.log('[dev]', kind, file);
  if (p) sessionStorage.setItem('csi-video-dev', JSON.stringify({ g: p.global, paused: p.paused, gentle: p.gentle }));
  location.reload(); };
</script>`;

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const path = decodeURIComponent(url.pathname);
  if (path === '/__sync') return sync(req, res);
  if (path === '/__dev') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    res.write(': hi\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  const f = normalize(join(root, path === '/' ? 'index.html' : path));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end('404'); return; }
  let body = readFileSync(f);
  if (f.endsWith('index.html')) body = Buffer.from(body.toString().replace('</body>', `${DEV}</body>`));
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(port, () => console.log(`dev: http://localhost:${port}/`));

let timer;
const pending = new Map();
const fire = (kind, file) => {
  pending.set(file, kind);
  clearTimeout(timer);
  timer = setTimeout(() => {
    send([...pending.values()].some((k) => k === 'page') ? 'page' : 'data', [...pending.keys()].join(','));
    pending.clear();
  }, 120);
};
for (const dir of ['js', 'data', '.']) {
  watch(join(root, dir), { recursive: false }, (_, name) => {
    if (!name || name.startsWith('.')) return;
    if (dir === '.' && !/\.(html|css)$/.test(name)) return;
    fire('page', name);
  });
}
