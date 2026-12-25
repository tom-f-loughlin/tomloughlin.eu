// The real Worker over the built pages, for a look on this computer: node test/serve.mjs, then http://127.0.0.1:8780
import http from 'node:http';
import fs from 'node:fs';
import zlib from 'node:zlib';
import worker from '../worker/index.js';
const OUT = new URL('../dist/site/browser', import.meta.url).pathname, TYPES = { html: 'text/html; charset=utf-8', xml: 'application/xml', txt: 'text/plain; charset=utf-8', js: 'text/javascript', json: 'application/json', woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', glb: 'model/gltf-binary' };
const ASSETS = { fetch: async (r) => { const p = new URL(r.url).pathname, f = OUT + (p === '/' ? '/index.html' : /\.\w+$/.test(p) ? p : p + '.html'); return fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f), { headers: { 'content-type': TYPES[f.split('.').pop()] ?? '' } }) : new Response(null, { status: 404 }); } };
http.createServer(async (q, s) => {
  const r = await worker.fetch(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers }), { ASSETS }, { waitUntil() {} }), h = Object.fromEntries(r.headers);
  let b = Buffer.from(await r.arrayBuffer());
  if (/text|javascript|json|xml/.test(h['content-type'] ?? '')) { b = zlib.brotliCompressSync(b); h['content-encoding'] = 'br'; }
  s.writeHead(r.status, h).end(q.method === 'HEAD' ? undefined : b);
}).listen(8780, '127.0.0.1', () => console.log('http://127.0.0.1:8780'));
