import type { Locale } from '@core/i18n/locale';
import type { Part } from '@core/i18n/message';
import { NO_PAGE, type PageOf } from '@core/page/page';
import { LISTED } from '@core/seo/seo';
import { readingData } from '@core/seo/structured-data';
import { ARTICLE, type Block, type BlockKind, type SourceBlock } from '@content/article';
import type { Language } from '@content/languages';
import { SITE } from '@content/site';
import type { Reading } from '@shared/reading/reading-layout';

/** A block of the article with its words filled in, ready to show. */
export type ArticleBlock<Kind extends BlockKind = BlockKind> = Block<string, readonly Part[], Kind>;
export interface ArticleView { readonly reading: Reading; readonly publishedLabel: string; readonly published: string; readonly date: string; readonly blocks: readonly ArticleBlock[] }

export const articlePage: PageOf<ArticleView> = (locale: Locale, slug) => {
  if (slug !== ARTICLE.slug) return NO_PAGE;
  const { language, link, text } = locale, { published } = ARTICLE, path = `/writing/${ARTICLE.slug}` as const;
  const title = text('article.closedWorlds.title'), summary = text('article.closedWorlds.summary'), tags = ARTICLE.tags.map((tag) => text(tag));
  return {
    found: true,
    view: {
      publishedLabel: text('article.page.published'), published, date: dateIn(language, published), blocks: ARTICLE.blocks.map((block) => fill(block, locale)),
      reading: { path, title, summary, tags, back: { href: `${link('/')}#writing`, label: text('article.page.back') }, contact: { href: `${link('/')}#contact`, label: text('article.page.contact') } },
    },
    seo: { ...LISTED, title: `${title} | ${SITE.name}`, description: summary, path, language, type: 'article', data: readingData(locale, { type: 'BlogPosting', url: SITE.origin + link(path), title, summary, tags, published }) },
  };
};

/** One way of filling for each kind of block. A kind that is missing here stops the build. */
const FILL: { readonly [Kind in BlockKind]: (block: SourceBlock<Kind>, locale: Locale) => ArticleBlock<Kind> } = {
  paragraph: ({ text }, { parts }) => ({ kind: 'paragraph', text: parts(text) }),
  heading: (block, { text }) => ({ kind: 'heading', text: text(block.text) }),
  quote: ({ text }, { parts }) => ({ kind: 'quote', text: parts(text) }),
  list: ({ items }, { parts }) => ({ kind: 'list', items: items.map(parts) }),
  code: (block) => block,
  table: ({ head, rows }, { text, parts }) => ({ kind: 'table', head: head.map((key) => text(key)), rows: rows.map(({ name, cells }) => ({ name: text(name), cells: cells.map(parts) })) }),
};
const fill = <Kind extends BlockKind>(block: SourceBlock<Kind>, locale: Locale): ArticleBlock<Kind> => FILL[block.kind](block, locale);

const dateIn = (language: Language, day: string): string =>
  new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day));
