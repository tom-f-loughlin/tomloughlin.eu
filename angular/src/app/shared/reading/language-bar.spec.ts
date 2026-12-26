import { LANGUAGES } from '@content/languages';
import { hrefsIn, nameFor, one, render, textIn, textsIn } from '../../testing/render';
import { LanguageBar } from './language-bar';

const bar = (language: 'en' | 'de') => render(LanguageBar, language, { path: '/writing/x' });

describe('the language bar', () => {
  it('links to the same page in every language, each in its own words', async () => {
    const page = await bar('de'), options = [...page.querySelectorAll('li a')];
    expect(options.map((option) => option.getAttribute('hreflang'))).toEqual([...LANGUAGES]);
    expect(options.map((option) => option.getAttribute('lang'))).toEqual([...LANGUAGES]);
    expect(hrefsIn(page, 'li a').slice(0, 3)).toEqual(['/writing/x', '/cs/writing/x', '/de/writing/x']);
    expect(textsIn(page, 'li a').slice(0, 3)).toEqual(['English', 'Čeština', 'Deutsch']);
  });
  it('marks the language of this page, and only that one', async () => {
    const page = await bar('de');
    expect(textsIn(page, '[aria-current=page]')).toEqual(['Deutsch']);
    expect(textIn(page, 'summary')).toBe('Deutsch');
    expect(nameFor(one(page, 'summary'))).toBe('Sprache: Deutsch');
    expect(nameFor(one(page, 'nav'))).toBe('Sprache');
  });
  it('leads home and to the text, in the same language', async () => {
    const german = await bar('de');
    expect(hrefsIn(german, '.brand')).toEqual(['/de']);
    expect(hrefsIn(german, '.skip')).toEqual(['/de/writing/x#main']);
    expect(german.querySelector('a')?.className).toBe('skip');
  });
  it('has no language in an English address', async () => {
    const english = await bar('en');
    expect(hrefsIn(english, '.brand')).toEqual(['/']);
    expect(hrefsIn(english, '.skip')).toEqual(['/writing/x#main']);
  });
});
