import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LANGUAGES } from '@content/languages';
import { LISTED, type ListedSeo, type PageSeo, Seo } from './seo';

const story: ListedSeo = { ...LISTED, title: 'A story', description: 'What it is about.', path: '/writing/x', language: 'de', type: 'article', data: [{ '@type': 'Article' }] };
const game: ListedSeo = { ...LISTED, title: 'A game', description: 'Five shots.', path: '/hockey', language: 'en', translated: false };
const missing: PageSeo = { listed: false, title: 'Not found', description: 'No page.', language: 'en' };

/** An empty document after these pages were described in it, one after the other. */
const describedBy = (...pages: readonly PageSeo[]): Document => {
  const page = document.implementation.createHTMLDocument();
  TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: page }] });
  for (const seo of pages) TestBed.inject(Seo).describe(seo);
  return page;
};
const contentOf = (page: Document, name: string) => [...page.head.querySelectorAll(`meta[name="${name}"], meta[property="${name}"]`)].map((tag) => tag.getAttribute('content'));
const linksOf = (page: Document, rel: string) => [...page.head.querySelectorAll(`link[rel="${rel}"]`)].map((link) => [link.getAttribute('hreflang') ?? '', link.getAttribute('href') ?? '']);
const dataOf = (page: Document) => [...page.head.querySelectorAll('script[type="application/ld+json"]')].map((script) => script.textContent);

describe('a listed page', () => {
  it('has its language, title, description and own address', () => {
    const page = describedBy(story);
    expect(page.documentElement.lang).toBe('de');
    expect(page.title).toBe('A story');
    expect(contentOf(page, 'description')).toEqual(['What it is about.']);
    expect(linksOf(page, 'canonical')).toEqual([['', 'https://tomloughlin.eu/de/writing/x']]);
    expect(contentOf(page, 'robots')).toEqual([]);
  });
  it('links to itself in every language, and to English for all others', () => {
    const links = linksOf(describedBy(story), 'alternate');
    expect(links.map(([language]) => language)).toEqual(['x-default', ...LANGUAGES]);
    expect(links).toContainEqual(['x-default', 'https://tomloughlin.eu/writing/x']);
    expect(links).toContainEqual(['en', 'https://tomloughlin.eu/writing/x']);
    expect(links).toContainEqual(['ja', 'https://tomloughlin.eu/ja/writing/x']);
  });
  it('has no other languages when it is in English only', () => {
    const page = describedBy(game);
    expect(linksOf(page, 'alternate')).toEqual([]);
    expect(linksOf(page, 'canonical')).toEqual([['', 'https://tomloughlin.eu/hockey']]);
  });
  it('has a preview with full addresses for people who share it', () => {
    const page = describedBy(story);
    expect(contentOf(page, 'og:url')).toEqual(['https://tomloughlin.eu/de/writing/x']);
    expect(contentOf(page, 'og:title')).toEqual(['A story']);
    expect(contentOf(page, 'og:type')).toEqual(['article']);
    expect(contentOf(page, 'og:image')).toEqual(['https://tomloughlin.eu/brand/social-card.png']);
    expect(contentOf(page, 'og:image:width')).toEqual(['1200']);
    expect(contentOf(page, 'twitter:card')).toEqual(['summary_large_image']);
  });
  it.each(LANGUAGES)('names a country that speaks %s', (language) => { expect(contentOf(describedBy({ ...story, language }), 'og:locale').join()).toMatch(new RegExp(`^${language}_[A-Z]{2}$`)); });
  it('cannot be ended early by its own data', () => {
    const data = [{ name: '</script><b>bold</b>' }];
    const [script = ''] = dataOf(describedBy({ ...story, data }));
    expect(script).not.toContain('<');
    expect(JSON.parse(script)).toEqual({ '@context': 'https://schema.org', '@graph': data });
  });
  it('has no data script when it has no data', () => { expect(dataOf(describedBy(game))).toEqual([]); });
  it('leaves nothing of the listed page before it', () => {
    const page = describedBy(story, game);
    expect(page.documentElement.lang).toBe('en');
    expect(page.title).toBe('A game');
    expect(contentOf(page, 'description')).toEqual(['Five shots.']);
    expect(contentOf(page, 'og:url')).toEqual(['https://tomloughlin.eu/hockey']);
    expect(linksOf(page, 'canonical')).toEqual([['', 'https://tomloughlin.eu/hockey']]);
    expect(linksOf(page, 'alternate')).toEqual([]);
    expect(dataOf(page)).toEqual([]);
  });
});

it('keeps a page that is not listed out of search engines, and gives it no address', () => {
  const page = describedBy(missing);
  expect(page.title).toBe('Not found');
  expect(contentOf(page, 'robots')).toEqual(['noindex']);
  expect(contentOf(page, 'og:url')).toEqual([]);
  expect(linksOf(page, 'canonical')).toEqual([]);
  expect(linksOf(page, 'alternate')).toEqual([]);
});

describe('a listed and an unlisted page, one after the other', () => {
  it('leaves nothing of the listed one', () => {
    const page = describedBy(story, missing);
    expect(contentOf(page, 'robots')).toEqual(['noindex']);
    expect(contentOf(page, 'og:url')).toEqual([]);
    expect(contentOf(page, 'twitter:card')).toEqual([]);
    expect([...linksOf(page, 'canonical'), ...linksOf(page, 'alternate'), ...dataOf(page)]).toEqual([]);
  });
  it('lists the second one again', () => { expect(contentOf(describedBy(missing, story), 'robots')).toEqual([]); });
});
