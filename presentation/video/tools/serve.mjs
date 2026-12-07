// Production server: static site/ plus the presenter sync relay (and opt-in ?dev=1 hot reload).
// node tools/serve.mjs [port] [dir]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, watch } from 'node:fs';
import { join, extname, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sync } from './sync.mjs';

const root = resolve(process.argv[3] || join(fileURLToPath(new URL('.', import.meta.url)), '../site'));
const port = +process.argv[2] || 8080;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.m4a': 'audio/mp4', '.png': 'image/png', '.svg': 'image/svg+xml' };
const clients = new Set();
const send = (kind, file) => clients.forEach((client) => client.write(`data: ${JSON.stringify({ kind, file })}\n\n`));
const DEV = `<script type="module">
const es = new EventSource('/__dev'), P = () => window.__p;
es.onmessage = (m) => { const { kind, file } = JSON.parse(m.data), p = P(); console.log('[dev]', kind, file);
  if (p) sessionStorage.setItem('csi-video-dev', JSON.stringify({ g: p.global, paused: p.paused, gentle: p.gentle }));
  location.reload(); };
</script>`;
setInterval(() => clients.forEach((client) => client.write(': ping\n\n')), 25000).unref();

let timer;
const pending = new Map();
const fire = (kind, file) => {
  pending.set(file, kind);
  clearTimeout(timer);
  timer = setTimeout(() => {
    const list = [...pending];
    pending.clear();
    if (list.length) send(list.some(([, k]) => k === 'page') ? 'page' : 'asset', list.map(([f]) => f).join(','));
  }, 120);
};
for (const [dir, kind] of [['js', 'page'], ['data', 'page'], ['.', 'page']]) {
  const path = join(root, dir);
  if (!existsSync(path)) continue;
  watch(path, { recursive: false }, (_, name) => {
    if (!name || name.startsWith('.') || name.startsWith('._')) return;
    if (dir === '.' && !/\.(html|css)$/.test(name)) return;
    fire(kind, name);
  });
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const path = decodeURIComponent(url.pathname);
  if (path === '/__sync') return sync(req, res);
  if (path === '/__dev') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' });
    res.write(': hi\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  const f = normalize(join(root, path === '/' ? 'index.html' : path));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return res.writeHead(404).end('404');
  if (f.endsWith('index.html') && url.searchParams.has('dev')) {
    const body = Buffer.from(readFileSync(f).toString().replace('</body>', `${DEV}</body>`));
    res.writeHead(200, { 'content-type': 'text/html', 'cache-control': 'no-store, no-cache, must-revalidate, max-age=0', 'cloudflare-cdn-cache-control': 'no-store', 'content-length': body.length });
    return res.end(body);
  }
  const fresh = /\.(js|html|css|json|glb|m4a)$/.test(f);
  const size = statSync(f).size;
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  const headers = {
    'content-type': types[extname(f)] || 'application/octet-stream',
    'cache-control': fresh ? 'no-store, no-cache, must-revalidate, max-age=0' : 'public, max-age=3600',
    ...(fresh ? { 'cloudflare-cdn-cache-control': 'no-store', 'cdn-cache-control': 'no-store' } : {}),
    'accept-ranges': 'bytes',
  };
  if (range) {
    const a = +range[1] || 0;
    const b = range[2] ? +range[2] : size - 1;
    res.writeHead(206, { ...headers, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
    return res.end(readFileSync(f).subarray(a, b + 1));
  }
  res.writeHead(200, { ...headers, 'content-length': size });
  res.end(readFileSync(f));
}).listen(port, () => console.log(`serve: ${root} on :${port}`));
