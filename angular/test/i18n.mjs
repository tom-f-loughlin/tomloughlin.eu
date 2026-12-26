// What public/stage.js gets in each language: the same words as the language files, and nothing it asks for is missing.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { IntlMessageFormat } from 'intl-messageformat';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/app/content/languages.ts';
import { stageMessages } from '../tools/i18n.mjs';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const messages = (language) => JSON.parse(read(`src/app/content/${language}.json`));
const stage = read('public/stage.js'), english = messages(DEFAULT_LANGUAGE);
// a gap keeps its name, and a number is written without its format
const words = (message) => new IntlMessageFormat(message.replaceAll(', number}', '}')).format(new Proxy({}, { has: () => true, get: (_, name) => `{${String(name)}}`, getOwnPropertyDescriptor: () => ({ configurable: true, enumerable: true }) }));

for (const language of LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE)) {
  const here = messages(language), { text, named } = stageMessages(stage, english, here);
  assert.ok(Object.keys(text).length > 100 && Object.keys(named).length > 5, `${language}: almost nothing for stage.js`);
  for (const [from, to] of Object.entries(text)) assert.ok(Object.keys(english).some((key) => words(english[key]) === from && words(here[key]) === to), `${language}: "${from}" is not in the language file`);
  for (const [key, message] of Object.entries(named)) assert.equal(message, words(here[key]), `${language}: ${key}`);
}
const small = { 'home.a.title': 'Data', 'home.b.title': 'Data' };
assert.throws(() => stageMessages(`p('Data')`, small, { 'home.a.title': 'Daten', 'home.b.title': 'Angaben' }), /cannot tell/);
assert.throws(() => stageMessages(`say('home.gone')`, small, small), /home\.gone/);
assert.throws(() => stageMessages(`say('home.n')`, { 'home.n': '{n, plural, other {#}}' }, { 'home.n': '{n, plural, other {#}}' }), /plain gaps/);
assert.deepEqual(JSON.parse(/const LANGS=(\[[^\]]+\])/.exec(stage)[1].replaceAll("'", '"')), [...LANGUAGES], 'stage.js offers other languages than the site has');

// how the texts are found, on a few made-up messages
const en = { 'home.a': 'Data', 'home.b': "Tom''s & mine", 'home.c': 'Hello {name}', 'home.d': '{n, number} km', 'page.e': 'Elsewhere', 'home.f': 'Unused' }, xx = { 'home.a': 'Daten', 'home.b': 'Toms & meine', 'home.c': 'Hallo {name}', 'home.d': '{n, number} Kilometer', 'page.e': 'Anderswo', 'home.f': 'x' };
assert.deepEqual(stageMessages(`p('Data');h('Tom's &amp; mine');p('Hello ');say('home.d');say('home.c');p('Elsewhere')`, en, xx), { text: { Data: 'Daten', "Tom's & mine": 'Toms & meine' }, named: { 'home.d': '{n} Kilometer', 'home.c': 'Hallo {name}' } });
assert.deepEqual(stageMessages(`p('Data')`, small, { 'home.a.title': 'Daten', 'home.b.title': 'Daten' }).text, { Data: 'Daten' }, 'the same words twice are fine when the translations agree');

// the tool itself, on a copy in a temporary folder: what it writes, and that a mistake stops the build
const at = (...p) => fileURLToPath(new URL(['..', ...p].join('/'), import.meta.url)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-'));
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
fs.cpSync(at('tools'), path.join(dir, 'tools'), { recursive: true }); fs.cpSync(at('src/app/content'), path.join(dir, 'src/app/content'), { recursive: true }); fs.symlinkSync(at('node_modules'), path.join(dir, 'node_modules')); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
const run = (script) => { fs.mkdirSync(path.join(dir, 'public/i18n'), { recursive: true }); fs.writeFileSync(path.join(dir, 'public/i18n/old.json'), '{}'); fs.writeFileSync(path.join(dir, 'public/stage.js'), script); return spawnSync(process.execPath, [path.join(dir, 'tools/i18n.mjs')], { encoding: 'utf8' }); };
const good = run(stage); assert.equal(good.status, 0, good.stderr);
assert.deepEqual(fs.readdirSync(path.join(dir, 'public/i18n')).sort(), LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE).map((l) => `home-${l}.json`).sort(), 'one file per translation, and old files are gone');
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'public/i18n/home-de.json'), 'utf8')), stageMessages(stage, english, messages('de')));
const bad = run(`${stage}\nsay('home.no.such.key')`); assert.notEqual(bad.status, 0, 'an unknown key stops the build'); assert.match(bad.stderr, /home\.no\.such\.key/);
const [one, two] = Object.keys(english).filter((key) => key.startsWith('home.') && !/[{<]/.test(english[key]));
fs.writeFileSync(path.join(dir, 'src/app/content/en.json'), JSON.stringify({ ...english, [one]: 'Zebra', [two]: 'Zebra' }));
const unclear = run(`${stage}\np('Zebra')`); assert.notEqual(unclear.status, 0, 'unclear English stops the build'); assert.match(unclear.stderr, /cannot tell which "Zebra" it means/);
console.log('stage.js gets the words of the language files.');
