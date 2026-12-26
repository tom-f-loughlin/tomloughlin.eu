// Serves the finished pages, answers the chat and notes AI agent visits.
import { handle, watch, mixpanelHost, mixpanelToken } from './agent-visit.js';
import { chat, isOn } from './chat.js';
export { ChatCounter } from './chat-counter.js';
import { purge, questions } from './chat-log.js';
import { DEFAULT_LANGUAGE, isLanguage } from '../src/app/content/languages.ts';
import { SITE } from '../src/app/content/site.ts';

// These few files still live only on the old site.
const OLD_FILES = new Set(['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/me.png']);
const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'DENY', 'Strict-Transport-Security': 'max-age=31536000', 'Cross-Origin-Opener-Policy': 'same-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' };
// The page may load code, fonts and pictures only from this site, and may talk only to this site and Mixpanel.
const policy = scripts => ["default-src 'none'", `script-src ${scripts}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self' https://api-eu.mixpanel.com https://api.mixpanel.com https://api-in.mixpanel.com", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'"].join('; ');
// The chat is the only one that finishes work after it has answered.
const APIS = { '/api/chat': chat, '/api/agent-visit': (request, env) => handle(request, env), '/questions': (request, env) => questions(request, env) };

/** One address for every page: no www, no index.html, no .html, no /en, no slash at the end. */
export const tidy = path => path.replace(/^\/en(?=\/|$)/, '').replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/(.)\/+$/, '$1') || '/';

/**
 * The site before this one sent /writing/x to /writing/x/ for good, and browsers remember that. Sending them back would go round in circles,
 * so these pages answer with the slash too. Their canonical link names the address without it.
 */
const wasMoved = pathname => /^\/(?:case-studies|writing)\/[^/]+\/$/.test(pathname);

/** The page ships with empty settings. The real ones live in the Worker, so no file needs editing. */
const settings = (html, env, nonce) => {
  const token = mixpanelToken(env);
  html = html.replace("chatEndpoint:''", isOn(env) ? "chatEndpoint:'/api/chat'" : "chatEndpoint:''").replace('chatSaved:false', `chatSaved:${!!env.DB}`).replace("agentEndpoint:''", "agentEndpoint:'/api/agent-visit'").replaceAll('<script>', `<script nonce="${nonce}">`);
  return token ? html.replace("mixpanelToken:''", `mixpanelToken:'${token}'`).replace("mixpanelHost:'https://api-eu.mixpanel.com'", `mixpanelHost:'${mixpanelHost(env)}'`) : html;
};

// Fonts never change, and tools/finish.mjs names each script after its content.
const cacheFor = path => /\.woff2$|-[0-9a-f]{10}\.js$/.test(path) ? 'public, max-age=31536000, immutable' : 'public, max-age=600, stale-while-revalidate=86400';

export default {
  // once a day: delete chat questions older than 30 days, even if nobody visits
  async scheduled(_event, env) { await purge(env); },

  async fetch(request, env, ctx) {
    const url = new URL(request.url), { pathname } = url, later = p => ctx.waitUntil(p);
    const send = (body, status, headers) => new Response(request.method === 'HEAD' ? null : body, { status, headers: { ...SAFE, ...(url.hostname.endsWith('.workers.dev') ? { 'X-Robots-Tag': 'noindex' } : {}), ...headers } });

    if (Object.hasOwn(APIS, pathname)) { const r = await APIS[pathname](request, env, later), headers = new Headers(r.headers); for (const k in SAFE) headers.set(k, SAFE[k]); return new Response(r.body, { status: r.status, headers }); }
    if (request.method !== 'GET' && request.method !== 'HEAD') return send('Not allowed\n', 405, { Allow: 'GET, HEAD' });

    const path = /^\/{2,}/.test(pathname) ? '/404' : tidy(pathname), www = url.hostname === 'www.tomloughlin.eu';
    if (www || (path !== pathname && path !== '/404' && !wasMoved(pathname))) return send(null, 301, { 'Cache-Control': 'no-cache', Location: (www ? SITE.origin : url.origin) + path + url.search });
    if (OLD_FILES.has(path)) return (env.PASS_HOSTS || '').split(',').includes(url.hostname) ? fetch(request) : send('Not found\n', 404, { 'Content-Type': 'text/plain; charset=utf-8' });

    const isPage = !/\.[a-z0-9]+$/i.test(path);
    if (isPage || path.endsWith('.txt')) watch(request, env, later);
    const ask = (to, headers) => env.ASSETS.fetch(new Request(new URL(to, url), { headers }));
    // the home page has a fresh nonce and settings every time, so it is never answered with "not changed"
    const reading = /\/(case-studies|writing)\//.test(path), ownScript = isPage && !reading;
    const got = path === '/404' ? null : await ask(path, ownScript ? undefined : request.headers);

    if (got?.status === 304) return send(null, 304, { ETag: got.headers.get('etag') ?? '' });
    if (got?.status !== 200) { const lost = await ask('/404'); return send(lost.body, 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Security-Policy': policy("'none'") }); }
    const headers = { 'Content-Type': got.headers.get('content-type') ?? 'application/octet-stream', ETag: got.headers.get('etag') ?? '' };
    if (!isPage) return send(got.body, 200, { ...headers, 'Cache-Control': cacheFor(path) });

    const first = path.split('/')[1];
    headers['Content-Language'] = isLanguage(first) ? first : DEFAULT_LANGUAGE;
    headers['Cache-Control'] = 'no-cache, no-transform'; // always checked, and a page that did not change is not sent again
    // Case studies and articles run no script at all.
    if (reading) return send(got.body, 200, { ...headers, 'Content-Security-Policy': policy("'none'") });
    const nonce = crypto.randomUUID().replaceAll('-', '');
    delete headers.ETag; // the settings can change without the file changing
    return send(settings(await got.text(), env, nonce), 200, { ...headers, 'Content-Security-Policy': policy(`'self' 'nonce-${nonce}'`) });
  },
};
