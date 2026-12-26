// Writes public/i18n/home-{lang}.json, what public/stage.js needs from the language files. Runs before `ng serve` and `ng build`. The output is not in git.
import fs from 'node:fs';
import path from 'node:path';
import { IntlMessageFormat } from 'intl-messageformat';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/app/content/languages.ts';

const ROOT = path.join(import.meta.dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const LITERAL = 0, ARGUMENT = 1, NUMBER = 2;

/** A message without ICU escapes: words, and {name} for a gap. The page has no ICU library, so anything more stops the build. */
const plain = (key, message) => new IntlMessageFormat(message).getAst().map((part) => {
  if (part.type === LITERAL) return part.value;
  if (part.type === ARGUMENT || part.type === NUMBER) return `{${part.value}}`;
  throw new Error(`${key}: stage.js can only fill plain gaps.`);
}).join('');

/**
 * Built pages are translated already, so stage.js only translates the English it writes itself.
 * - text: every home message whose English words stand in stage.js, found by those words
 * - named: every message that stage.js asks for by its key
 */
export const stageMessages = (stage, english, translated) => {
  const named = {}, text = {};
  for (const [, key] of stage.matchAll(/'((?:common|home)(?:\.\w+)+)'/g)) {
    if (!(key in english)) throw new Error(`stage.js asks for ${key}, and no language file has it.`);
    named[key] = plain(key, translated[key]);
  }
  for (const key of Object.keys(english).filter((k) => /^(?:common|home)\./.test(k))) {
    const words = plain(key, english[key]);
    if (/\{\w+\}/.test(words) || !(stage.includes(words) || stage.includes(words.replaceAll('&', '&amp;')))) continue;
    const here = plain(key, translated[key]);
    if (Object.hasOwn(text, words) && text[words] !== here) throw new Error(`stage.js cannot tell which "${words}" it means: ${key} has another translation.`);
    text[words] = here;
  }
  return { text, named };
};

if (import.meta.main) {
  const messages = (language) => JSON.parse(read(`src/app/content/${language}.json`));
  const stage = read('public/stage.js'), english = messages(DEFAULT_LANGUAGE), out = path.join(ROOT, 'public/i18n');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  for (const language of LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE)) fs.writeFileSync(path.join(out, `home-${language}.json`), JSON.stringify(stageMessages(stage, english, messages(language))));
}
