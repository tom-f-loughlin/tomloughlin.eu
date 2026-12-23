// Serves the site, puts the Mixpanel settings into the page, and notes AI agent visits.
// Files come from the ASSETS binding. If there is none, they come from SOURCE (a base web address).
import { handle, watch, mixpanelHost, mixpanelToken } from './agent-visit.js';
import { chat } from './chat.js';
import { purge, questions } from './chat-log.js';

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', txt: 'text/plain; charset=utf-8', woff2: 'font/woff2', glb: 'model/gltf-binary', webp: 'image/webp' };
const FILES = new Set(['/index.html', '/d3-lite.js', '/hockey3d.js', '/local.js', '/llms.txt', '/robots.txt', '/models/goalkeeper.glb', '/models/goalkeeper.webp', '/models/player.glb', '/models/player.webp', '/fonts/geist.woff2', '/fonts/geist-ext.woff2', '/fonts/geist-mono.woff2', '/fonts/geist-mono-ext.woff2']);
// Sent with every answer. The page may load code, fonts and pictures only from this site, and may talk only to this site and Mixpanel.
const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY', 'Strict-Transport-Security': 'max-age=31536000', 'Cross-Origin-Opener-Policy': 'same-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' };
const policy = nonce => ["default-src 'none'", `script-src 'self' 'nonce-${nonce}'`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self' https://api-eu.mixpanel.com https://api.mixpanel.com https://api-in.mixpanel.com", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'"].join('; ');
const kept = new Map(); // files already fetched from SOURCE, kept while this copy of the Worker lives

async function file(path, request, env) {
  if (env.ASSETS) {
    const r = await env.ASSETS.fetch(new Request(new URL(path === '/index.html' ? '/' : path, request.url), { headers: request.headers }));
    return r.status === 200 ? { body: path === '/index.html' ? await r.text() : r.body, etag: r.headers.get('etag') } : r.status === 304 ? { same: true } : null;
  }
  if (!env.SOURCE || !FILES.has(path)) return null;
  // SOURCE with a full commit id never changes, so it is kept for good. A branch name is checked again every five minutes.
  const key = env.SOURCE + path, fixed = /\/[0-9a-f]{40}\//.test(env.SOURCE), had = kept.get(key), now = Date.now();
  if (!had || (!fixed && now - had.at > 300000)) {
    const r = await fetch(key, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': fixed ? 86400 : 60, '300-599': 0 } } }).catch(() => null);
    if (r?.ok) {
      const bytes = await r.arrayBuffer(), hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
      kept.set(key, { bytes, etag: `"${hash}"`, at: now });
    } else if (had) had.at = now - 240000; // could not check: keep serving the copy we have, and try again in a minute
    else return null;
  }
  const { bytes, etag } = kept.get(key);
  return { body: path === '/index.html' ? new TextDecoder().decode(bytes) : bytes, etag };
}

// The page ships with empty settings. The real ones live in the Worker's settings, so no file needs editing.
const settings = (html, env, nonce) => {
  const token = mixpanelToken(env);
  html = html.replace("chatEndpoint:''", env.AI ? "chatEndpoint:'/api/chat'" : "chatEndpoint:''").replace('chatSaved:false', `chatSaved:${!!env.DB}`).replaceAll('<script>', `<script nonce="${nonce}">`).replace('<script type="module">', `<script type="module" nonce="${nonce}">`).replace("agentEndpoint:''", "agentEndpoint:'/api/agent-visit'");
  return token ? html.replace("mixpanelToken:''", `mixpanelToken:'${token}'`).replace("mixpanelHost:'https://api-eu.mixpanel.com'", `mixpanelHost:'${mixpanelHost(env)}'`) : html;
};

export default {
  // once a day: delete chat questions older than 30 days, even if nobody visits
  async scheduled(event, env) { await purge(env); },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // On the real domain the old site still owns every address this Worker does not. Those requests go on to it, untouched.
    const onward = (env.PASS_HOSTS || '').split(',').includes(url.hostname), p0 = url.pathname === '/' ? '/index.html' : url.pathname;
    if (onward && url.pathname !== '/api/agent-visit' && url.pathname !== '/api/chat' && url.pathname !== '/questions' && (!FILES.has(p0) || p0 === '/robots.txt')) {
      if (request.method === 'GET' && /(^|\/)[^./]*$|\.(html|txt)$/.test(url.pathname)) watch(request, env, p => ctx.waitUntil(p));
      const old = await fetch(request);
      // case studies and articles get the visitor's language: one script, added to the page on its way through
      if (request.method !== 'GET' || !/^\/(case-studies|writing)\//.test(url.pathname) || old.status !== 200 || !/text\/html/.test(old.headers.get('content-type') || '')) return old;
      const headers = new Headers(old.headers); for (const h of ['content-length', 'content-encoding', 'etag']) headers.delete(h);
      return new Response((await old.text()).replace('</head>', () => '<script src="/local.js" defer></script></head>'), { status: 200, headers });
    }
    if (url.pathname === '/api/chat') { const r = await chat(request, env, p => ctx.waitUntil(p)); for (const k in SAFE) r.headers.set(k, SAFE[k]); return r; }
    if (url.pathname === '/questions') { const r = await questions(request, env); for (const k in SAFE) r.headers.set(k, SAFE[k]); return r; }
    if (url.pathname === '/api/agent-visit') { const r = await handle(request, env); for (const k in SAFE) r.headers.set(k, SAFE[k]); return r; }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not allowed\n', { status: 405, headers: { Allow: 'GET, HEAD', ...SAFE } });
    const path = url.pathname === '/' ? '/index.html' : url.pathname, ext = path.split('.').pop();
    if (ext === 'html' || ext === 'txt') watch(request, env, p => ctx.waitUntil(p));
    const got = await file(path, request, env);
    if (!got) return new Response('Page not found. The site is at /\n', { status: 404, headers: { 'Content-Type': TYPES.txt, ...SAFE } });
    const headers = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': ext === 'html' ? 'no-cache, no-transform' : ext === 'woff2' ? 'public, max-age=2592000' : 'public, max-age=600', ...SAFE };
    if (got.same) return new Response(null, { status: 304, headers });
    if (ext === 'html') { const nonce = crypto.randomUUID().replaceAll('-', ''); headers['Content-Security-Policy'] = policy(nonce); return new Response(request.method === 'HEAD' ? null : settings(got.body, env, nonce), { headers }); } // no ETag: the settings can change without the file changing
    if (got.etag) { headers.ETag = got.etag; if (request.headers.get('if-none-match') === got.etag) return new Response(null, { status: 304, headers }); }
    return new Response(request.method === 'HEAD' ? null : got.body, { headers });
  },
};
