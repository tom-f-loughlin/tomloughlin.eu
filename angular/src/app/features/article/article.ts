import type { Locale } from '@core/i18n/locale';
import type { PageOf } from '@core/page/page';
import { readingData } from '@core/seo/structured-data';
import { ARTICLE, type Block, type Slot } from '@content/article';
import type { Language } from '@content/languages';
import { SITE } from '@content/site';
import type { Reading } from '@shared/reading/reading-layout';

export interface Line { readonly text: string; readonly slots?: readonly Slot[] }
/** A block of the article with its words filled in, ready to show. */
export type ArticleBlock =
  | (Line & { readonly kind: 'paragraph' | 'heading' | 'quote' })
  | { readonly kind: 'list'; readonly items: readonly Line[] }
  | { readonly kind: 'table'; readonly head: readonly string[]; readonly rows: readonly (readonly Line[])[] }
  | Extract<Block, { kind: 'code' }>;
export interface ArticleView { readonly reading: Reading; readonly publishedLabel: string; readonly published: string; readonly date: string; readonly blocks: readonly ArticleBlock[] }

export const articlePage: PageOf<ArticleView> = (locale: Locale, slug) => {
  if (slug !== ARTICLE.slug) return undefined;
  const { language, link, content: { ui, article } } = locale, { published } = ARTICLE, path = `/writing/${ARTICLE.slug}` as const;
  const { title, summary, tags } = article;
  return {
    view: {
      publishedLabel: ui.published, published, date: dateIn(language, published), blocks: ARTICLE.blocks.map((block) => fill(block, article.texts)),
      reading: { path, title, summary, tags, back: { href: `${link('/')}#writing`, label: ui.backToWriting }, contact: { href: `${link('/')}#contact`, label: ui.discussSystem } },
    },
    seo: { title: `${title} | ${SITE.name}`, description: summary, path, language, type: 'article', data: readingData(locale, { type: 'BlogPosting', url: SITE.origin + link(path), title, summary, tags, published }) },
  };
};

const fill = (block: Block, texts: readonly string[]): ArticleBlock => {
  const word = (index: number): string => {
    const text = texts[index];
    if (text === undefined) throw new Error(`The article has no text ${index}.`);
    return text;
  };
  switch (block.kind) {
    case 'code': return block;
    case 'list': return { kind: 'list', items: block.items.map((item) => ({ text: word(item) })) };
    case 'table': return { kind: 'table', head: block.head.map(word), rows: block.rows.map((row) => row.map((cell) => ({ ...cell, text: word(cell.text) }))) };
    default: return { ...block, text: word(block.text) };
  }
};

const dateIn = (language: Language, day: string): string =>
  new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day));
