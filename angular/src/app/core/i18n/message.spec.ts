import { CONTENT } from '@content/content';
import { localeOf } from './locale';
import { partsOf, textOf } from './message';

const bold = (text: string) => ({ text, bold: true }), plain = (text: string) => ({ text, bold: false });

describe('a message', () => {
  it('becomes bold words, code and links', () => {
    const resolve = { code: 'resolve' }, a2ui = { link: 'https://a2ui.org', label: 'A2UI' };
    expect(partsOf('en', '<strong>Add. </strong>Call {resolve} in {a2ui}.', { resolve, a2ui })).toEqual([bold('Add. '), plain('Call '), resolve, plain(' in '), a2ui, plain('.')]);
  });
  it('reads a value as text, never as markup', () => { expect(partsOf('en', '{name}', { name: '<strong>x</strong>' })).toEqual([plain('<strong>x</strong>')]); });
  it('knows ICU apostrophes', () => { expect(textOf(partsOf('en', `the agent''s '{key}'`, {}))).toBe(`the agent's {key}`); });
  it('stops at a missing value', () => { expect(() => partsOf('en', '{name}', {})).toThrow(); });
});

it('writes numbers the way each language does', async () => {
  const place = 'Dublin', distance = 1465;
  expect(localeOf('en', await CONTENT.en()).text('home.hero.place.distance', { place, distance })).toBe('Dublin, 1,465 km from my desk');
  expect(localeOf('de', await CONTENT.de()).text('home.hero.place.distance', { place, distance })).toBe('Dublin, 1.465 km von meinem Schreibtisch');
});
