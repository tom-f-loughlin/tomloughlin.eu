// What a search engine gets from the built pages, before any script runs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import { OUT } from './built.mjs';
import { DEFAULT_LANGUAGE, LANGUAGES, pathIn } from '../src/app/content/languages.ts';
import { JOBS, QUOTES, SERVICES } from '../src/app/content/portfolio.ts';
import { SITE } from '../src/app/content/site.ts';

const read = (file) => fs.readFileSync(`${OUT}/${file}`, 'utf8'), squeeze = (text) => text.replace(/\s+/g, ' ').trim();
const listed = new Map(), titles = new Map(), descriptions = new Map();

for (const file of fs.readdirSync(OUT, { recursive: true }).map(String).filter((f) => f.endsWith('.html'))) {
  const { document } = new JSDOM(read(file)).window, all = (what) => [...document.querySelectorAll(what)], one = (what) => { const found = all(what); assert.equal(found.length, 1, `${file}: ${what}`); return found[0]; };
  if (file === '404.html') { assert.equal(one('meta[name=robots]').content, 'noindex'); continue; }

  assert.equal(all('meta[name=robots]').length, 0, `${file} is hidden from search engines`);
  one('h1'); one('meta[name=viewport]'); one('meta[property="og:image"]');
  for (const [text, seen] of [[one('title').textContent, titles], [one('meta[name=description]').content, descriptions]]) {
    assert.ok(text.length > 20, `${file}: “${text}”`); assert.ok(!seen.has(text), `${file} and ${seen.get(text)}: “${text}”`); seen.set(text, file);
  }
  assert.deepEqual(all('img:not([alt])').map((i) => i.src), [], `${file}: pictures without a text`);
  const { '@graph': data } = JSON.parse(one('script[type="application/ld+json"]').textContent);
  assert.ok(data.length && data.every((d) => d['@type']), `${file}: structured data`);

  const address = one('link[rel=canonical]').href, picture = one('meta[property="og:image"]').content;
  assert.equal(address, SITE.origin + (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`)); assert.ok(fs.existsSync(OUT + picture.replace(SITE.origin, '')), picture);
  listed.set(address, Object.fromEntries(all('link[hreflang]').map((l) => [l.hreflang, l.href])));
}

// each language names the others, and they name it back
for (const [address, languages] of listed) for (const other of Object.values(languages)) assert.deepEqual(listed.get(other), languages, `${address} and ${other}`);

// services, jobs and recommendations are on the page itself, in its own language
for (const language of LANGUAGES) {
  const words = JSON.parse(fs.readFileSync(new URL(`../src/app/content/${language}.json`, import.meta.url), 'utf8'));
  const page = squeeze(new JSDOM(read(language === DEFAULT_LANGUAGE ? 'index.html' : `${pathIn(language, '/').slice(1)}.html`)).window.document.body.textContent);
  const wanted = [...SERVICES.flatMap((s) => [s.name, s.fit, s.summary, ...s.results, s.proof]), ...JOBS.flatMap((j) => [j.role, ...j.points.map((p) => p.text)])].map((key) => words[key]);
  for (const text of [...wanted, ...JOBS.map((j) => j.company), ...QUOTES.flatMap((q) => [q.person, words[q.role], words[q.full].replace(/<\/?strong>/g, '')])]) assert.ok(page.includes(squeeze(text)), `${language}: “${text}” is not on the page`);
}

const robots = read('robots.txt'), map = read('sitemap.xml');
assert.ok(robots.includes(`Sitemap: ${SITE.origin}/sitemap.xml`)); assert.doesNotMatch(robots, /Disallow/);
assert.deepEqual([...map.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]).sort(), [...listed.keys()].sort());
console.log(`${listed.size} pages are ready for search engines.`);
