// Runs tools/finish.mjs on a tiny made-up build in a temporary folder: what it changes, and what stops the build.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TOOL = path.join(import.meta.dirname, '../tools/finish.mjs'), ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'finish-'));
process.on('exit', () => fs.rmSync(ROOT, { recursive: true, force: true }));

const LINKS = (at) => `<link rel="canonical" href="https://tomloughlin.eu${at}"><link rel="alternate" href="https://tomloughlin.eu/" hreflang="en"><link rel="alternate" href="https://tomloughlin.eu/de" hreflang="de"><link rel="alternate" type="application/rss+xml" href="/feed">`;
const page = ({ head = LINKS('/'), title = '<title>Tom</title>', body = '<h1><span>Hello</span></h1>' } = {}) => `<!doctype html><html><head><base href="/">${title}${head}<link rel="stylesheet" href="styles-AB12.css" media="print"><noscript><link rel="stylesheet" href="styles-AB12.css"></noscript><link rel="modulepreload" href="chunk-AB.js"><script type="application/ld+json">{"a":1}</script></head><body><app-root>${body}</app-root>
<script src="main-AB12.js" type="module"></script><script id="ng-state" type="application/json">{"b":
2}</script></body></html>`;
const HOME = '<app-home-page><h1>Hi</h1></app-home-page>';
const build = {
  'index.html': page({ body: HOME }), 'de/index.html': page({ body: HOME, head: LINKS('/de') }), 'de/writing/a/index.html': page({ head: LINKS('/de/writing/a') }), '404.html': page({ head: '' }), 'index.csr.html': '<html>empty shell</html>',
  'styles-AB12.css': 'b{color:red}', 'main-AB12.js': 'x', 'chunk-AB.js': 'x', 'polyfills-AB.js': 'x', 'keep.js': 'mine', 'fonts/a.woff2': 'font',
  'd3-lite.js': 'var d3={};', 'hockey3d.js': 'export const make=()=>1;', 'stage.js': "(() => {\n  // a remark\n  const longName = 'Bühler';\n  import('./hockey3d.js').then((m) => m.make(longName));\n  fetch('/i18n/home-'+longName+'.json');\n})();\n", 'i18n/home-de.json': '{}',
};
let nth = 0;
/** Writes the build with some files changed (null leaves one out) and runs the tool in it. */
const finish = (changes = {}) => {
  const cwd = path.join(ROOT, String(++nth)), out = path.join(cwd, 'dist/site/browser');
  fs.mkdirSync(path.join(cwd, 'dist/site/server'), { recursive: true });
  for (const [name, text] of Object.entries({ ...build, ...changes })) if (text !== null) { fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true }); fs.writeFileSync(path.join(out, name), text); }
  const { status, stdout, stderr } = spawnSync(process.execPath, [TOOL], { cwd, encoding: 'utf8' });
  return { status, stdout, stderr, cwd, files: fs.readdirSync(out, { recursive: true }).map(String).sort(), read: (name) => fs.readFileSync(path.join(out, name), 'utf8') };
};
const stops = (changes, why) => { const r = finish(changes); assert.notEqual(r.status, 0, `the build must stop: ${why}`); assert.match(r.stderr, why); };

const r = finish();
assert.equal(r.status, 0, r.stderr);
assert.match(r.stdout, /^4 pages, 3 addresses in the sitemap\./);

// scripts are named after what is in them, and the game is loaded by its new name
const [d3, game, stage] = ['d3-lite', 'hockey3d', 'stage'].map((n) => r.files.find((f) => new RegExp(`^${n}-[0-9a-f]{10}\\.js$`).test(f)));
for (const f of [d3, game, stage]) assert.equal(/-([0-9a-f]{10})\.js$/.exec(f)[1], createHash('sha256').update(r.read(f)).digest('hex').slice(0, 10), f);
assert.equal(r.read(d3), build['d3-lite.js'], 'a script that is minified already is not touched');
assert.ok(r.read(stage).includes(`import("./${game}")`), r.read(stage));
assert.doesNotMatch(r.read(stage), /a remark|longName|\/hockey3d\.js/); assert.match(r.read(stage), /Bühler/);
const other = finish({ 'hockey3d.js': 'export const make=()=>2;' });
assert.ok(!other.files.includes(game) && !other.files.includes(stage) && other.files.includes(d3), 'a new game gives new names to the game and to stage.js only');

const said = finish({ 'i18n/home-de.json': '{"a":"b"}' });
assert.ok(!said.files.includes(stage) && said.files.includes(game), 'new words give stage.js a new name, because it asks for them by a new address');
assert.match(r.read(stage), /\.json\?v=[0-9a-f]{10}/); stops({ 'stage.js': "import('./hockey3d.js')" }, /no longer loads its words/);

// addresses without a slash at the end, and nothing of Angular left
assert.deepEqual(r.files, ['404.html', d3, 'de', 'de.html', 'de/writing', 'de/writing/a.html', 'fonts', 'fonts/a.woff2', game, 'i18n', 'i18n/home-de.json', 'index.html', 'keep.js', 'sitemap.xml', stage].sort());
assert.ok(!fs.existsSync(path.join(r.cwd, 'dist/site/server')));
for (const f of ['index.html', 'de.html', 'de/writing/a.html', '404.html']) {
  const html = r.read(f);
  assert.doesNotMatch(html, /<base|modulepreload|ng-state|type="module"|<noscript|rel="stylesheet"/, f);
  assert.ok(html.includes('<style>b{color:red}</style>') && html.includes('<script type="application/ld+json">{"a":1}</script>'), f);
}

// only the home pages run scripts, with empty settings that the Worker fills in
for (const f of ['index.html', 'de.html']) assert.ok(r.read(f).endsWith(`<script>self.SITE={mixpanelToken:'',mixpanelHost:'https://api-eu.mixpanel.com',agentEndpoint:'',chatEndpoint:'',chatSaved:false}</script><script src="/${d3}" defer></script><script src="/${stage}" defer></script></body></html>`), f);
for (const f of ['de/writing/a.html', '404.html']) assert.doesNotMatch(r.read(f), /<script(?! type="application\/ld)/, f);

// the sitemap: a page without an own address is left out, and each page names its languages
const map = r.read('sitemap.xml'), languages = '<xhtml:link rel="alternate" hreflang="en" href="https://tomloughlin.eu/"/><xhtml:link rel="alternate" hreflang="de" href="https://tomloughlin.eu/de"/>';
assert.deepEqual([...map.matchAll(/<url><loc>([^<]+)<\/loc>(.*)<\/url>/g)].map((m) => [m[1], m[2]]), ['/de', '/de/writing/a', '/'].map((p) => [`https://tomloughlin.eu${p}`, languages]));

// what stops the build
stops({ 'de/index.html': page({ body: '<p>no heading</p>' }) }, /de\/index\.html did not render/);
stops({ 'de/index.html': page({ body: '<h1><span></span></h1>' }) }, /de\/index\.html did not render/);
stops({ 'de/index.html': page({ title: '' }) }, /de\/index\.html did not render/);
stops({ 'de/index.html': page({ title: '<title></title>' }) }, /de\/index\.html did not render/);
stops({ '404.html': page({ head: '<script>alert(1)</script>' }) }, /404\.html still has a script: <script>/);
stops({ '404.html': page({ head: '<script src="https://x.test/a.js"></script>' }) }, /404\.html still has a script/);
stops({ '404.html': page({ head: '<link rel="canonical" href="https://other.test/">' }) }, /Wrong address in 404\.html: https:\/\/other\.test/);
stops({ 'stage.js': 'const nothing = 1;' }, /stage\.js no longer loads the game/);
stops({ 'd3-lite.js': null }, /d3-lite\.js/);
console.log('tools/finish.mjs works.');
