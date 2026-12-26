import { TestBed } from '@angular/core/testing';
import { CONTENT } from '@content/content';
import { localeIn } from '../../testing/render';
import { LocaleStore } from './locale';

describe('a locale', () => {
  it('has the words of its language', async () => {
    expect((await localeIn('en')).text('common.action.close')).toBe('Close');
    expect((await localeIn('de')).text('common.action.close')).toBe('Schließen');
  });
  it('gives a sentence as parts, with its gaps filled', async () => {
    const { parts } = await localeIn('en'), code = { code: 'LINE_9' }, miss = { code: 'not_found' };
    expect(parts({ text: 'article.closedWorlds.openWorld.cases.lineTable.retire', slots: { lineNine: code, notFound: miss } }))
      .toEqual([{ text: 'Delete ', bold: false }, code, { text: '. The next lookup is ', bold: false }, miss, { text: '.', bold: false }]);
  });
  it('links to pages in its own language', async () => {
    expect((await localeIn('en')).link('/writing/x')).toBe('/writing/x');
    expect((await localeIn('ja')).link('/writing/x')).toBe('/ja/writing/x');
  });
});

describe('the locale store', () => {
  it('says what is missing when a page asks for words too early', () => { expect(() => TestBed.inject(LocaleStore).current()).toThrow(/loadLocale/); });
  it('holds the language that was loaded last', async () => {
    const store = TestBed.inject(LocaleStore);
    const german = await store.load('de');
    expect(store.current()).toBe(german);
    await store.load('cs');
    expect(store.current().language).toBe('cs');
    expect(store.current().text('common.language')).toBe((await CONTENT.cs())['common.language']);
  });
});
