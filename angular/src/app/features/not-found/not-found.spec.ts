import { hrefsIn, nameFor, one, render, textsIn } from '../../testing/render';
import { notFoundPage } from './not-found';
import { NotFoundPage } from './not-found-page';

describe('the 404 page', () => {
  it('is not listed by search engines', () => { expect(notFoundPage()).toMatchObject({ found: true, seo: { listed: false, language: 'en' } }); });
  it('says what happened and where to go', async () => {
    const page = await render(NotFoundPage);
    expect(textsIn(page, 'main > h1')).toEqual(['This page isn’t here.']);
    expect(nameFor(one(page, 'nav'))).toBe('Where to go');
    expect(hrefsIn(page, 'nav a')).toEqual(['/', '/#work', '/writing/ai-needs-closed-worlds']);
    expect(textsIn(page, 'nav a').every(Boolean)).toBe(true);
  });
});
