import { TestBed } from '@angular/core/testing';
import type { Language } from '@content/languages';
import { LocaleStore } from './locale';
import { LocalNumberPipe, PathPipe, TextPipe } from './pipes';

/** A pipe as a page in this language gets it. */
const pipeIn = async <P>(language: Language, pipe: new () => P): Promise<P> => {
  await TestBed.inject(LocaleStore).load(language);
  return TestBed.runInInjectionContext(() => new pipe());
};

describe('the pipes of a template', () => {
  it('write a message, with or without gaps', async () => {
    const english = await pipeIn('en', TextPipe), german = await pipeIn('de', TextPipe);
    expect(english.transform('home.hero.place.home', { place: 'Prague' })).toBe('Prague, in the city I call home');
    expect(german.transform('common.language')).toBe('Sprache');
  });
  it('write an address in the language of the reader', async () => {
    expect((await pipeIn('en', PathPipe)).transform('/')).toBe('/');
    expect((await pipeIn('fr', PathPipe)).transform('/')).toBe('/fr');
    expect((await pipeIn('fr', PathPipe)).transform('/writing/x')).toBe('/fr/writing/x');
  });
  it('write a number the way the language does', async () => {
    expect((await pipeIn('en', LocalNumberPipe)).transform(35000)).toBe('35,000');
    expect((await pipeIn('de', LocalNumberPipe)).transform(35000)).toBe('35.000');
  });
  it('refuse to work before the words are loaded', () => { expect(() => TestBed.runInInjectionContext(() => new TextPipe())).toThrow(/loadLocale/); });
});
