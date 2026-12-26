// What a screen reader gets on every built page: the right language, a name for everything it can reach, and no label left in English.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/app/content/languages.ts';

const OUT = path.join(import.meta.dirname, '../dist/site/browser');
const messages = (language) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, `../src/app/content/${language}.json`), 'utf8'));
const LABELS = ['aria-label', 'aria-description', 'aria-valuetext', 'aria-roledescription', 'alt', 'title', 'placeholder'];
const tidy = (text) => (text ?? '').replace(/\s+/g, ' ').trim();
const read = (file) => new JSDOM(fs.readFileSync(path.join(OUT, file), 'utf8')).window.document;
const files = fs.readdirSync(OUT, { recursive: true }).filter((file) => file.endsWith('.html') && file !== '404.html');
const LATER = '#hour,#toast button'; // hidden until stage.js needs them: the dial speaks for the first, and the second gets its words then
const problems = [];

/** The name a screen reader says, in the order the standard gives. */
const nameOf = (e, page) => tidy(
  (e.getAttribute('aria-labelledby') ?? '').split(' ').map((id) => (id ? page.getElementById(id)?.textContent : '')).join(' ')
  || e.getAttribute('aria-label') || [...(e.labels ?? [])].map((l) => l.textContent).join(' ') || e.getAttribute('alt')
  || e.textContent || [...e.querySelectorAll('img')].map((i) => i.alt).join(' ') || e.getAttribute('title') || e.getAttribute('placeholder'));

for (const file of files) {
  const page = read(file), [first] = file.split(/[/.]/), language = LANGUAGES.includes(first) ? first : DEFAULT_LANGUAGE;
  const wrong = (what) => problems.push(`${file}: ${what}`);
  if (page.documentElement.lang !== language) wrong(`the page says it is in "${page.documentElement.lang}"`);
  for (const e of page.querySelectorAll('a[href],button,input,select,textarea,summary,dialog,[role=img],[role=tablist],[role=tab],[role=group],[role=dialog],[role=slider],[role=listbox],[role=combobox],[tabindex="0"]')) if (!nameOf(e, page) && !e.matches(LATER)) wrong(`no name: ${e.outerHTML.slice(0, 120)}`);
  for (const e of page.querySelectorAll('img:not([alt])')) wrong(`no text for a picture: ${e.outerHTML.slice(0, 120)}`);
  for (const name of ['aria-labelledby', 'aria-describedby', 'aria-controls']) for (const e of page.querySelectorAll(`[${name}]`)) for (const id of e.getAttribute(name).split(' ')) if (!page.getElementById(id)) wrong(`${name} points to #${id}, which is not there`);
  // what stays in English says so
  if (language !== DEFAULT_LANGUAGE) for (const e of page.querySelectorAll('#agents')) if (e.lang !== 'en') wrong('the English part for AI agents does not say it is English');
}

// each translated page has the labels of the English one, in its own words
const english = messages(DEFAULT_LANGUAGE);
for (const language of LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE)) {
  const here = messages(language), same = new Set(Object.keys(english).filter((key) => english[key] === here[key]).map((key) => english[key]));
  for (const file of files.filter((f) => f === `${language}.html` || f.startsWith(`${language}/`))) {
    const labels = (page) => LABELS.flatMap((name) => [...page.body.querySelectorAll(`[${name}]`)].filter((e) => !e.closest('#agents')).map((e) => ({ name, id: e.id, text: tidy(e.getAttribute(name)) })));
    const source = labels(read(file === `${language}.html` ? 'index.html' : file.slice(language.length + 1))), found = labels(read(file));
    if (source.length !== found.length) problems.push(`${file}: ${found.length} labels, and ${source.length} in English`);
    // names of people and towns stay as they are, and so do words that are the same in both languages
    found.forEach(({ name, id, text }, i) => { if (text && text === source[i]?.text && !same.has(text) && !/^q\d$/.test(id) && text !== 'Galway') problems.push(`${file}: ${name} is still English: ${text}`); });
  }
}
assert.deepEqual([...new Set(problems)], []);
console.log(`A screen reader finds names and the right language on ${files.length} pages.`);
