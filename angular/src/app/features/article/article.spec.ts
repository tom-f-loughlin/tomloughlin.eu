import { ARTICLE } from '@content/article';
import { found, localeIn } from '../../testing/render';
import { articlePage } from './article';

const articleIn = async (language: 'en' | 'de' | 'ja') => found(articlePage(await localeIn(language), ARTICLE.slug));

describe('the article', () => {
  it('writes its date the way each language does, on the same day in every time zone', async () => {
    expect((await articleIn('en')).view).toMatchObject({ published: '2026-10-09', date: '9 October 2026' });
    expect((await articleIn('de')).view.date).toBe('9. Oktober 2026');
    expect((await articleIn('ja')).view.date).toBe('2026年10月9日');
  });
  it('leads back to the writing and contact parts of the home page in the same language', async () => {
    expect((await articleIn('en')).view.reading).toMatchObject({ back: { href: '/#writing' }, contact: { href: '/#contact' } });
    expect((await articleIn('de')).view.reading).toMatchObject({ back: { href: '/de#writing' }, contact: { href: '/de#contact' } });
  });
  it('keeps the order of its blocks and changes no code', async () => {
    const { blocks } = (await articleIn('de')).view, samples = (all: readonly { readonly kind: string }[]) => all.filter(({ kind }) => kind === 'code');
    expect(blocks.map(({ kind }) => kind)).toEqual(ARTICLE.blocks.map(({ kind }) => kind));
    expect(samples(blocks)).toEqual(samples(ARTICLE.blocks));
  });
  it('fills a table with one cell for each column after the name', async () => {
    const tables = (await articleIn('en')).view.blocks.flatMap((block) => (block.kind === 'table' ? [block] : []));
    expect(tables.map(({ head }) => head)).toEqual([['Case', 'Add', 'Retire']]);
    for (const { head, rows } of tables) for (const { cells } of rows) expect(cells.length).toBe(head.length - 1);
  });
  it('is a dated blog post for search engines', async () => {
    const { seo } = await articleIn('de');
    expect(seo).toMatchObject({ path: '/writing/ai-needs-closed-worlds', type: 'article', data: [{ '@type': 'BlogPosting', url: 'https://tomloughlin.eu/de/writing/ai-needs-closed-worlds', datePublished: '2026-10-09' }, {}] });
    expect(seo.title).toMatch(/ \| Tom Loughlin$/);
  });
});
