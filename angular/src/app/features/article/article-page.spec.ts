import { ARTICLE, type BlockKind } from '@content/article';
import type { Part } from '@core/i18n/message';
import { found, hrefsIn, localeIn, one, render, textIn, textsIn, wordsOf } from '../../testing/render';
import { type ArticleBlock, articlePage, type ArticleView } from './article';
import { ArticlePage } from './article-page';

const plain = (text: string): readonly Part[] => [{ text, bold: false }];
const viewIn = async (language: 'en' | 'de'): Promise<ArticleView> => found(articlePage(await localeIn(language), ARTICLE.slug)).view;

/**
 * One block of each kind, and the words a reader must get, by selector.
 * The compiler asks for every kind here, and the test fails when article-page.html has no case for it.
 */
const SAMPLES: { readonly [Kind in BlockKind]: { readonly block: ArticleBlock<Kind>; readonly shows: Readonly<Record<string, readonly string[]>> } } = {
  paragraph: { block: { kind: 'paragraph', text: plain('A thought.') }, shows: { p: ['A thought.'] } },
  heading: { block: { kind: 'heading', text: 'A part' }, shows: { h2: ['A part'] } },
  quote: { block: { kind: 'quote', text: plain('Said once.') }, shows: { blockquote: ['Said once.'] } },
  list: { block: { kind: 'list', items: [plain('First'), plain('Second')] }, shows: { 'ul > li': ['First', 'Second'] } },
  code: { block: { kind: 'code', language: 'ts', code: 'const a = 1 < 2' }, shows: { figcaption: ['ts'], 'pre code': ['const a = 1 < 2'] } },
  table: {
    block: { kind: 'table', head: ['Case', 'Add'], rows: [{ name: 'Lines', cells: [plain('A row')] }] },
    shows: { 'thead th[scope=col]': ['Case', 'Add'], 'tbody th[scope=row]': ['Lines'], 'tbody td': ['A row'] },
  },
};

describe('the article page', () => {
  it.each(Object.entries(SAMPLES))('shows a %s', async (_kind, { block, shows }) => {
    const page = await render(ArticlePage, 'en', { view: { ...(await viewIn('en')), blocks: [block] } });
    const article = one(page, 'article');
    expect(wordsOf(article.textContent)).not.toBe('');
    expect(Object.fromEntries(Object.keys(shows).map((selector) => [selector, textsIn(article, selector)]))).toEqual(shows);
  });
  it('shows every block of the article, in order', async () => {
    const view = await viewIn('en'), page = await render(ArticlePage, 'en', { view });
    expect(one(page, 'article').children.length).toBe(ARTICLE.blocks.length);
    expect(textsIn(page, 'article h2')).toEqual(view.blocks.flatMap((block) => (block.kind === 'heading' ? [block.text] : [])));
    expect(hrefsIn(page, 'article a')).toContain('https://a2ui.org/introduction/what-is-a2ui/');
  });
  it('says when it was published, for readers and for machines', async () => {
    const page = await render(ArticlePage, 'de', { view: await viewIn('de') });
    expect(textIn(page, '.eyebrow')).toBe('Veröffentlicht 9. Oktober 2026');
    expect(one(page, 'time').getAttribute('datetime')).toBe('2026-10-09');
  });
  it('lets a keyboard reach the parts that scroll sideways', async () => {
    const page = await render(ArticlePage, 'en', { view: await viewIn('en') });
    const wide = [...page.querySelectorAll('pre, .table')];
    expect(wide.length).toBeGreaterThan(1);
    for (const part of wide) expect(part.getAttribute('tabindex')).toBe('0');
  });
});
