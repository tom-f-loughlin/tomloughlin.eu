// What public/stage.js gets in each language: the same words as the language files, and nothing it asks for is missing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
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
console.log('stage.js gets the words of the language files.');
