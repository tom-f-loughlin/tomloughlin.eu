// After `ng build`: every page is finished HTML, so the framework code, the start tags and the empty shell are not shipped.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { SITE } from '../src/app/content/site.ts';

const OUT = 'dist/site/browser';
// the esbuild that Angular itself brings, so there is no second copy to keep up to date
const { transformSync } = createRequire(import.meta.resolve('@angular/build'))('esbuild');

const hash = (content) => createHash('sha256').update(content).digest('hex').slice(0, 10);

/** Gives a script a name made from its content, so browsers may keep it for a year. A changed script gets a new name. */
const named = (file, change = (code) => code) => {
  const at = path.join(OUT, file), code = change(fs.readFileSync(at, 'utf8'));
  const name = file.replace('.js', `-${hash(code)}.js`);
  fs.writeFileSync(path.join(OUT, name), code);
  fs.rmSync(at);
  return name;
};
// d3-lite.js and hockey3d.js arrive minified
const game = named('hockey3d.js'), d3 = named('d3-lite.js');
// the words of stage.js, all languages together: new words get a new address, so a browser never mixes an old file with a new script
const words = hash(fs.readdirSync(path.join(OUT, 'i18n')).sort().map((f) => fs.readFileSync(path.join(OUT, 'i18n', f), 'utf8')).join());
const stage = named('stage.js', (code) => {
  if (!code.includes("import('./hockey3d.js')")) throw new Error('stage.js no longer loads the game.');
  if (!code.includes("+'.json')")) throw new Error('stage.js no longer loads its words.');
  // short lines, because the error report names the line
  return transformSync(code.replace("'./hockey3d.js'", `'./${game}'`).replace("+'.json')", `+'.json?v=${words}')`), { minify: true, charset: 'utf8', lineLimit: 500 }).code;
});

const files = fs.readdirSync(OUT, { recursive: true }).map(String);
const pages = files.filter((f) => f.endsWith('.html'));
let count = 0;
for (const file of pages) {
  const at = path.join(OUT, file);
  if (file === 'index.csr.html') { fs.rmSync(at); continue; }
  const html = fs.readFileSync(at, 'utf8')
    .replace(/<base [^>]*>/, '')
    // the shared style file is one kilobyte of font rules: inside the page it saves a request
    .replace(/<link rel="stylesheet" href="(styles-[\w-]+\.css)"[^>]*>/, (_, f) => `<style>${fs.readFileSync(path.join(OUT, f), 'utf8')}</style>`)
    .replace(/<noscript><link rel="stylesheet"[^>]*><\/noscript>/, '')
    .replace(/<\/app-root>\s+/, '</app-root>')
    .replace(/<link rel="modulepreload"[^>]*>/g, '')
    .replace(/<script\b(?=[^>]*type="module")[^>]*><\/script>/g, '')
    .replace(/<script\b(?=[^>]*id="ng-state")[^>]*>.*?<\/script>/gs, '');
  const left = [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0]).filter((t) => !/ld\+json/.test(t));
  // Angular reports a page that failed and carries on. A page without a heading must stop the build.
  if (!/<h1\b[^>]*>(?:<[^>]+>)*[^<\s]/.test(html) || !/<title>[^<]+/.test(html)) throw new Error(`${file} did not render.`);
  if (left.length) throw new Error(`${file} still has a script: ${left[0]}`);
  // only the home page runs a script; the Worker fills in the settings
  const page = html.includes('<app-home-page')
    ? html.replace('</body>', () => `<script>self.SITE={mixpanelToken:'',mixpanelHost:'https://api-eu.mixpanel.com',agentEndpoint:'',chatEndpoint:'',chatSaved:false}</script><script src="/${d3}" defer></script><script src="/${stage}" defer></script></body>`)
    : html;
  // /de/index.html becomes /de.html, so the address has no slash at the end
  const flat = file === 'index.html' ? file : file.replace(/\/index\.html$/, '.html');
  fs.writeFileSync(path.join(OUT, flat), page);
  if (flat !== file) fs.rmSync(at);
  count++;
}
for (const f of files) if (/^(?:(main|chunk|polyfills)-.*\.js|styles-.*\.css)$/.test(f)) fs.rmSync(path.join(OUT, f));
fs.rmSync('dist/site/server', { recursive: true, force: true });
for (const dir of files.sort((a, b) => b.length - a.length)) { const at = path.join(OUT, dir); if (fs.existsSync(at) && fs.statSync(at).isDirectory() && !fs.readdirSync(at).length) fs.rmdirSync(at); }

// one line per page, with its other languages
const links = (html) => [...html.matchAll(/<link rel="alternate"[^>]*>/g)].map((m) => [/hreflang="([^"]+)"/.exec(m[0])?.[1], /href="([^"]+)"/.exec(m[0])?.[1]]).filter(([l]) => l);
const urls = fs.readdirSync(OUT, { recursive: true }).map(String).filter((f) => f.endsWith('.html')).sort().flatMap((f) => {
  const html = fs.readFileSync(path.join(OUT, f), 'utf8'), url = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (!url) return [];
  if (!url.startsWith(SITE.origin)) throw new Error(`Wrong address in ${f}: ${url}`);
  return [`<url><loc>${url}</loc>${links(html).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('')}</url>`];
});
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`${count} pages, ${urls.length} addresses in the sitemap.`);
