import { IntlMessageFormat } from 'intl-messageformat';
import { ARGUMENTS, CONTENT } from './content';
import { ARTICLE } from './article';
import { CASE_STUDIES } from './case-studies';
import { LANGUAGES, nameOf, pathIn, isLanguage, TRANSLATIONS } from './languages';
import { QUOTES } from './portfolio';

type Ast = ReturnType<IntlMessageFormat['getAst']>;
const LITERAL = 0, TAG = 8;
/** The gaps and tags of a message, such as ['resolve', '<strong>']. A message that is not valid ICU throws here. */
const marksIn = (ast: Ast): string[] => ast.flatMap((part) => (part.type === LITERAL ? [] : part.type === TAG ? [`<${part.value}>`, ...marksIn(part.children)] : 'value' in part ? [part.value] : []));
const marksOf = (message: string) => [...new Set(marksIn(new IntlMessageFormat(message).getAst()))].sort();

describe('languages', () => {
  it('keeps English at the root and gives the others a prefix', () => {
    expect(pathIn('en', '/')).toBe('/');
    expect(pathIn('de', '/')).toBe('/de');
    expect(pathIn('de', '/writing/x')).toBe('/de/writing/x');
  });
  it('knows only real languages', () => {
    expect(LANGUAGES.every(isLanguage)).toBe(true);
    for (const other of ['xx', 'EN', 'de ', '', undefined, 0]) expect(isLanguage(other)).toBe(false);
  });
  it('translates into every language but English', () => { expect(['en', ...TRANSLATIONS]).toEqual([...LANGUAGES]); });
  it('names each language in its own words, with a capital letter', () => {
    expect(LANGUAGES.map(nameOf)).toEqual(['English', 'Čeština', 'Deutsch', 'Français', 'Español', 'Italiano', 'Nederlands', 'Polski', 'Slovenčina', 'Português', 'Dansk', '日本語']);
  });
});

describe.each(LANGUAGES)('messages in %s', (language) => {
  it('has the keys of the English file, in the same order, and no empty message', async () => {
    const here = await CONTENT[language]();
    expect(Object.keys(here)).toEqual(Object.keys(await CONTENT.en()));
    expect(Object.values(here).every((message) => message.trim())).toBe(true);
  });
  it('has valid ICU messages with the gaps and tags of the English ones', async () => {
    const en = Object.entries(await CONTENT.en()), here = Object.values(await CONTENT[language]());
    expect(here.map(marksOf)).toEqual(en.map(([, message]) => marksOf(message)));
  });
  it('never shows a phone number', async () => { expect(JSON.stringify(await CONTENT[language]())).not.toMatch(/\+\d{3}[\s\d]{8,}/); });
});

it('names its keys by feature and meaning', async () => {
  for (const key of Object.keys(await CONTENT.en())) expect(key).toMatch(/^(common|home|reading|caseStudy|article)(\.[a-z][A-Za-z0-9]*|\.\d)+$/);
});
it('tells the compiler about every gap', async () => {
  const gaps = Object.entries(await CONTENT.en()).map(([key, message]) => [key, marksOf(message).filter((mark) => !mark.startsWith('<'))] as const).filter(([, names]) => names.length);
  expect(Object.fromEntries(gaps)).toEqual(Object.fromEntries(Object.entries(ARGUMENTS).map(([key, names]) => [key, [...names].sort()])));
});
it('gives every case study and article an address of its own', () => {
  const slugs = [...CASE_STUDIES.map(({ slug }) => slug), ARTICLE.slug];
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const slug of slugs) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
});
it('quotes only words the person said', async () => {
  const en = await CONTENT.en(), plain = (message: string) => message.replace(/<\/?strong>|[“”.]/g, '').toLowerCase();
  for (const { short, full } of QUOTES) expect(plain(en[full])).toContain(plain(en[short]));
});
it.each(TRANSLATIONS)('translates every recommendation into %s', async (language) => {
  const en = await CONTENT.en(), here = await CONTENT[language]();
  for (const { short, full } of QUOTES) { expect(here[full]).toMatch(/<strong>.{12,}<\/strong>/); expect(here[short]).not.toBe(en[short]); expect(here[full]).not.toBe(en[full]); }
});
