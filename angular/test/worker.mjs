// Runs the real Worker over the built pages: addresses, redirects, languages, safety headers, and nothing lost from the old site.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../worker/index.js';
import { OUT } from './built.mjs';

const TYPES = { html: 'text/html', xml: 'application/xml', txt: 'text/plain', js: 'text/javascript' };
const ASSETS = { fetch: async (r) => {
  const p = new URL(r.url).pathname, file = p === '/' ? '/index.html' : /\.\w+$/.test(p) ? p : p + '.html', at = OUT + file;
  if (!fs.existsSync(at)) return new Response(null, { status: 404 });
  return r.headers.get('if-none-match') === '"x"' ? new Response(null, { status: 304, headers: { etag: '"x"' } }) : new Response(fs.readFileSync(at), { headers: { etag: '"x"', 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream' } });
} };
const env = { ASSETS, AI: {}, CHAT_COUNTERS: {}, MIXPANEL_TOKEN: '', PASS_HOSTS: 'tomloughlin.eu' }, ctx = { waitUntil() {} };
const get = (path, host = 'tomloughlin.eu', init) => worker.fetch(new Request(`https://${host}${path}`, init), env, ctx);
const LANGS = 'en cs de fr es it nl pl sk pt da ja'.split(' '), PAGES = ['/', '/case-studies/industrial-ui-contract', '/case-studies/offline-retail-sync', '/case-studies/reactive-healthcare-performance', '/writing/ai-needs-closed-worlds'];
const at = (l, p) => l === 'en' ? p : `/${l}${p === '/' ? '' : p}`;

let pages = 0;
const titles = new Map(), every = new Set(LANGS.flatMap((l) => PAGES.map((p) => at(l, p))));
for (const l of LANGS) for (const p of PAGES) {
  const path = at(l, p), r = await get(path), html = await r.text();
  assert.equal(r.status, 200, path);
  assert.equal(r.headers.get('content-language'), l);
  assert.match(html, new RegExp(`<html lang="${l}"`), path);
  assert.equal(html.match(/<h1\b/g).length, 1, `${path}: one main heading`);
  assert.ok(html.includes(`<link rel="canonical" href="https://tomloughlin.eu${path}"`), `${path}: own address`);
  for (const other of LANGS) assert.ok(html.includes(`href="https://tomloughlin.eu${at(other, p)}" data-seo="" hreflang="${other}"`), `${path}: link to ${other}`);
  const title = /<title>([^<]+)/.exec(html)[1], said = /name="description" content="([^"]+)/.exec(html)[1];
  assert.ok(said.length > 50, `${path}: description`);
  titles.set(path, title);
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) JSON.parse(m[1]);
  assert.ok(!/href="tel:|\+420/.test(html), `${path}: no phone number`);
  assert.ok(!/\{\{|\}\}|\[object|undefined</.test(html.replace(/<(code|style|script)\b.*?<\/\1>/gs, '')), `${path}: finished text`);
  for (const [, href] of html.matchAll(/<a\b[^>]* href="(\/[^"#?]*)/g)) assert.ok(every.has(href) || href === '/hockey' || fs.existsSync(OUT + href), `${path}: broken link ${href}`);
  if (p !== '/') { assert.ok(!/<script(?! type="application\/ld)/.test(html), `${path}: no script`); assert.match(r.headers.get('content-security-policy'), /script-src 'none'/); }
  pages++;
}
for (const p of PAGES.slice(0, 4)) assert.equal(new Set(LANGS.map((l) => titles.get(at(l, p)))).size, 12, `${p}: a title per language`);

const moved = { '/en': '/', '/en/': '/', '/index.html': '/', '/de/': '/de', '/hockey/': '/hockey', '/de/index.html': '/de', '/en/writing/ai-needs-closed-worlds': '/writing/ai-needs-closed-worlds' };
for (const [from, to] of Object.entries(moved)) { const r = await get(from + '?a=1'); assert.equal(r.status, 301, from); assert.equal(r.headers.get('cache-control'), 'no-cache', 'a redirect can change later'); assert.equal(r.headers.get('location'), `https://tomloughlin.eu${to}?a=1`, from); }
// the site before this one sent these to the address with a slash for good, and browsers remember it: a redirect back would never end
for (const at of ['/writing/ai-needs-closed-worlds/', '/case-studies/industrial-ui-contract/', '/case-studies/offline-retail-sync/', '/case-studies/reactive-healthcare-performance/']) {
  const r = await get(at); assert.equal(r.status, 200, at); assert.ok((await r.text()).includes(`<link rel="canonical" href="https://tomloughlin.eu${at.slice(0, -1)}"`), at);
}
assert.equal((await get('/de?x=1', 'www.tomloughlin.eu')).headers.get('location'), 'https://tomloughlin.eu/de?x=1');
for (const lost of ['/nothing', '/xx', '/writing/no', '//evil.example', '/de/hockey']) { const r = await get(lost); assert.equal(r.status, 404, lost); assert.match(await r.text(), /This page isn’t here/); }
assert.equal((await get('/', 'tomloughlin.eu', { method: 'POST' })).status, 405);
assert.equal((await get('/writing/ai-needs-closed-worlds', 'tomloughlin.eu', { headers: { 'if-none-match': '"x"' } })).status, 304);
assert.equal((await get('/', 'tomloughlin.eu', { headers: { 'if-none-match': '"x"' } })).status, 200);
assert.equal((await get('/', 'tomloughlin-preview.x.workers.dev')).headers.get('x-robots-tag'), 'noindex');
const map = await (await get('/sitemap.xml')).text(); assert.equal(map.match(/<loc>/g).length, 61); for (const p of every) assert.ok(map.includes(`<loc>https://tomloughlin.eu${p}</loc>`), `sitemap: ${p}`);
// the scripts of the home page: named after their content, kept for a year, and allowed by the policy
for (const l of LANGS) {
  const r = await get(at(l, '/')), html = await r.text(), nonce = /'nonce-(\w+)'/.exec(r.headers.get('content-security-policy'))[1], tags = [...html.matchAll(/<script\b(?![^>]*ld\+json)([^>]*)>/g)].map((m) => m[1].trim());
  assert.equal(tags.length, 3, `${l}: settings, d3 and stage`); assert.equal(tags[0], `nonce="${nonce}"`);
  assert.ok(html.includes("chatEndpoint:'/api/chat',chatSaved:false") && html.includes("agentEndpoint:'/api/agent-visit'"), `${l}: the settings are filled in`);
  for (const tag of tags.slice(1)) { const js = await get(/src="([^"]+)" defer/.exec(tag)[1]); assert.equal(js.status, 200, tag); assert.match(js.headers.get('cache-control'), /immutable/, tag); }
}
console.log(`All Worker checks pass: ${pages} pages in 12 languages.`);
