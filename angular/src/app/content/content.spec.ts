import { CONTENT } from './content';
import { LANGUAGES, pathIn, isLanguage } from './languages';

const marks = (text: string) => (text.match(/\{\d+\}/g) ?? []).sort().join();

describe('languages', () => {
  it('keeps English at the root and gives the others a prefix', () => {
    expect(pathIn('en', '/')).toBe('/');
    expect(pathIn('de', '/')).toBe('/de');
    expect(pathIn('de', '/writing/x')).toBe('/de/writing/x');
  });
  it('knows only real languages', () => { expect(isLanguage('ja')).toBe(true); expect(isLanguage('xx')).toBe(false); });
});

describe.each(LANGUAGES)('content in %s', (language) => {
  it('has every text, and the same code and links as English', async () => {
    const en = await CONTENT.en(), here = await CONTENT[language]();
    expect(Object.keys(here.home).sort()).toEqual(Object.keys(en.home).sort());
    expect(Object.values(here.home).every((t) => t.trim())).toBe(true);
    expect(here.article.texts.map(marks)).toEqual(en.article.texts.map(marks));
  });
  it('never shows a phone number', async () => { expect(JSON.stringify(await CONTENT[language]())).not.toMatch(/\+\d{3}[\s\d]{8,}/); });
});
