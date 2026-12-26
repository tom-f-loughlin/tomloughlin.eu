// The rules of worker/index.js on made-up pages, so it needs no build. test/worker.mjs checks the real pages.
import assert from 'node:assert/strict';
import worker, { tidy } from '../worker/index.js';

const LIVE = 'tomloughlin.eu', PREVIEW = 'tomloughlin-preview.x.workers.dev';
const HOME = `<html><script type="application/ld+json">{}</script><script>self.SITE={mixpanelToken:'',mixpanelHost:'https://api-eu.mixpanel.com',agentEndpoint:'',chatEndpoint:'',chatSaved:false}</script><script src="/stage-0123456789.js" defer></script></html>`;
const FILES = { '/': HOME, '/de': HOME, '/hockey': HOME, '/writing/a': '<p>words</p>', '/de/case-studies/b': '<p>Wörter</p>', '/404': 'lost page', '/llms.txt': 'facts', '/stage-0123456789.js': '1', '/stage.js': '1', '/stage-012345678.js': '1', '/fonts/a.woff2': 'f', '/a.jpg': 'j', '/i18n/home-de.json': '{}' };
const TYPES = { js: 'text/javascript', txt: 'text/plain', woff2: 'font/woff2', jpg: 'image/jpeg', json: 'application/json' };
let asked = [];
const ASSETS = { fetch: async (r) => {
  const path = new URL(r.url).pathname; asked.push(path);
  if (!Object.hasOwn(FILES, path)) return new Response('not here', { status: 404 });
  if (r.headers.get('if-none-match') === '"1"') return new Response(null, { status: 304, headers: { etag: '"1"' } });
  return new Response(FILES[path], { headers: { etag: '"1"', 'content-type': TYPES[path.split('.')[1]] ?? 'text/html' } });
} };
const passed = [];
globalThis.fetch = async (r) => { passed.push(r.url ?? String(r)); return new Response('old file'); };
const get = (path, { host = LIVE, env = {}, ...init } = {}) => worker.fetch(new Request(`https://${host}${path}`, init), { ASSETS, PASS_HOSTS: 'tomloughlin.eu,www.tomloughlin.eu', ...env }, { waitUntil() {} });
const safe = (r, where) => {
  for (const [k, v] of Object.entries({ 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY', 'strict-transport-security': 'max-age=31536000', 'cross-origin-opener-policy': 'same-origin' })) assert.equal(r.headers.get(k), v, `${where}: ${k}`);
  assert.match(r.headers.get('permissions-policy'), /camera=\(\), microphone=\(\)/, where);
};

// one address for every page
for (const [from, to] of Object.entries({ '/': '/', '/en': '/', '/en/': '/', '/en/writing/a': '/writing/a', '/en/index.html': '/', '/index.html': '/', '/de/index.html': '/de', '/de.html': '/de', '/de/': '/de', '/de///': '/de', '/english': '/english', '/a.jpg': '/a.jpg' })) assert.equal(tidy(from), to, from);
let r = await get('/de.html?a=1&b=2');
assert.deepEqual([r.status, r.headers.get('location')], [301, 'https://tomloughlin.eu/de?a=1&b=2']); safe(r, 'a redirect');
r = await get('/en/writing/a/', { host: 'www.tomloughlin.eu' });
assert.equal(r.headers.get('location'), 'https://tomloughlin.eu/writing/a', 'www and the tidy address in one step');
r = await get('/de/', { host: PREVIEW });
assert.equal(r.headers.get('location'), `https://${PREVIEW}/de`, 'the preview stays on the preview');
r = await get('/en//evil.example');
assert.equal(new URL(r.headers.get('location')).host, LIVE, 'a redirect never leaves the site');

// not found
for (const path of ['/nothing', '/no.txt', '//evil.example', '/404']) {
  r = await get(path);
  assert.equal(r.status, 404, path); assert.equal(await r.text(), 'lost page', path); safe(r, path);
  assert.equal(r.headers.get('cache-control'), 'no-cache', path); assert.match(r.headers.get('content-security-policy'), /script-src 'none'/, path);
}

// methods
for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) { r = await get('/', { method }); assert.equal(r.status, 405, method); assert.equal(r.headers.get('allow'), 'GET, HEAD'); safe(r, method); }
for (const path of ['/', '/writing/a', '/a.jpg', '/nothing']) {
  const full = await get(path), head = await get(path, { method: 'HEAD' });
  assert.equal(head.status, full.status, path); assert.equal(await head.text(), '', `HEAD ${path} has no body`);
  const same = (x) => [...x.headers].map(([k, v]) => [k, v.replace(/nonce-\w+/, 'nonce')]);
  assert.deepEqual(same(head), same(full), `HEAD ${path} has the same headers`);
}

// the home page: a fresh nonce, on every script of its own and nowhere else
const nonceOf = (x) => /'nonce-([0-9a-f]{32})'/.exec(x.headers.get('content-security-policy'))[1];
r = await get('/'); safe(r, '/');
let html = await r.text(), nonce = nonceOf(r);
assert.ok(html.includes(`<script nonce="${nonce}">self.SITE`)); assert.equal(html.split('nonce=').length, 2);
assert.notEqual(nonceOf(await get('/')), nonce, 'a new nonce each time');
const policy = r.headers.get('content-security-policy');
for (const rule of ["default-src 'none'", `script-src 'self' 'nonce-${nonce}'`, "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'", "form-action 'self'"]) assert.ok(policy.split('; ').includes(rule), rule);

// settings
const TOKEN = 'abcdef0123456789abcdef0123456789';
const settings = async (env) => { const page = await (await get('/', { env })).text(); return new Function(`const self={};${/self\.SITE=\{.*?\}/.exec(page)[0]};return self.SITE`)(); };
const none = { mixpanelToken: '', mixpanelHost: 'https://api-eu.mixpanel.com', agentEndpoint: '/api/agent-visit', chatEndpoint: '', chatSaved: false };
assert.deepEqual(await settings({}), none);
assert.deepEqual(await settings({ AI: {} }), none, 'no chat without a limit');
assert.deepEqual(await settings({ AI: {}, CHAT_COUNTERS: {} }), { ...none, chatEndpoint: '/api/chat' });
assert.deepEqual(await settings({ DB: {} }), { ...none, chatSaved: true });
assert.deepEqual(await settings({ MIXPANEL_TOKEN: TOKEN, MIXPANEL_HOST: 'https://api-in.mixpanel.com' }), { ...none, mixpanelToken: TOKEN, mixpanelHost: 'https://api-in.mixpanel.com' });
assert.deepEqual(await settings({ MIXPANEL_TOKEN: TOKEN, MIXPANEL_HOST: "https://evil.test/'" }), { ...none, mixpanelToken: TOKEN }, 'only a Mixpanel address');
assert.deepEqual(await settings({ MIXPANEL_TOKEN: "x';alert(1)//" }), none, 'a strange token never reaches the page');

// search engines stay off the preview
for (const path of ['/', '/nothing', '/a.jpg', '/de/']) {
  assert.equal((await get(path, { host: PREVIEW })).headers.get('x-robots-tag'), 'noindex', path);
  assert.equal((await get(path)).headers.get('x-robots-tag'), null, path);
}

// how long browsers keep a file
const FOREVER = 'public, max-age=31536000, immutable', SHORT = 'public, max-age=600, stale-while-revalidate=86400', CHECK = 'no-cache, no-transform';
for (const [path, cache] of Object.entries({ '/stage-0123456789.js': FOREVER, '/fonts/a.woff2': FOREVER, '/stage.js': SHORT, '/stage-012345678.js': SHORT, '/a.jpg': SHORT, '/llms.txt': SHORT, '/i18n/home-de.json': SHORT, '/': CHECK, '/writing/a': CHECK })) assert.equal((await get(path)).headers.get('cache-control'), cache, path);
assert.equal((await get('/a.jpg')).headers.get('content-type'), 'image/jpeg');

// not changed
const again = { headers: { 'if-none-match': '"1"' } };
for (const path of ['/writing/a', '/a.jpg']) { r = await get(path, again); assert.equal(r.status, 304, path); assert.equal(r.headers.get('etag'), '"1"'); assert.equal(await r.text(), ''); safe(r, `304 ${path}`); }
for (const path of ['/', '/de', '/hockey']) { r = await get(path, again); assert.equal(r.status, 200, `${path} has new settings each time`); assert.equal(r.headers.get('etag'), null, path); }

// files that are still on the old site
for (const path of ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/me.png']) {
  asked = []; passed.length = 0;
  assert.equal(await (await get(path)).text(), 'old file', path); assert.deepEqual(passed, [`https://tomloughlin.eu${path}`]);
  for (const other of [{ host: PREVIEW }, { env: { PASS_HOSTS: undefined } }]) { r = await get(path, other); assert.equal(r.status, 404, `${path}: the preview has no old site`); safe(r, path); }
  assert.equal(passed.length, 1); assert.deepEqual(asked, []);
}

// languages, and pages that only have words
for (const [path, language] of Object.entries({ '/': 'en', '/hockey': 'en', '/writing/a': 'en', '/de': 'de', '/de/case-studies/b': 'de' })) assert.equal((await get(path)).headers.get('content-language'), language, path);
assert.equal((await get('/a.jpg')).headers.get('content-language'), null);
for (const path of ['/writing/a', '/de/case-studies/b']) { r = await get(path); assert.match(r.headers.get('content-security-policy'), /script-src 'none'/, path); assert.equal(await r.text(), FILES[path]); assert.equal(r.headers.get('etag'), '"1"'); }

// the APIs get the safety headers too
r = await get('/api/chat'); assert.equal(r.status, 405); safe(r, '/api/chat'); assert.equal(r.headers.get('content-type'), 'application/json; charset=utf-8');
r = await get('/questions'); assert.equal(r.status, 404); safe(r, '/questions');
r = await get('/api/agent-visit'); assert.equal(r.status, 200); safe(r, '/api/agent-visit');
r = await get('/constructor'); assert.equal(r.status, 404, 'only the listed APIs answer');
console.log('All Worker rules pass.');
