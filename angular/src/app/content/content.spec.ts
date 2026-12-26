import { IntlMessageFormat } from 'intl-messageformat';
import { ARGUMENTS, CONTENT } from './content';
import { LANGUAGES, pathIn, isLanguage } from './languages';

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
  it('knows only real languages', () => { expect(isLanguage('ja')).toBe(true); expect(isLanguage('xx')).toBe(false); });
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
