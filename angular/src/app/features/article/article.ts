import type { Locale } from '@core/i18n/locale';
import { NO_PAGE, type PageOf } from '@core/page/page';
import { LISTED } from '@core/seo/seo';
import { readingData } from '@core/seo/structured-data';
import { ARTICLE, type Block, type BlockKind, type Line } from '@content/article';
import type { Language } from '@content/languages';
import { SITE } from '@content/site';
import type { Reading } from '@shared/reading/reading-layout';

/** A block of the article with its words filled in, ready to show. */
export type ArticleBlock = Block<string>;
export interface ArticleView { readonly reading: Reading; readonly publishedLabel: string; readonly published: string; readonly date: string; readonly blocks: readonly ArticleBlock[] }

export const articlePage: PageOf<ArticleView> = (locale: Locale, slug) => {
  if (slug !== ARTICLE.slug) return NO_PAGE;
  const { language, link, content: { ui, article } } = locale, { published } = ARTICLE, path = `/writing/${ARTICLE.slug}` as const;
  const { title, summary, tags } = article, words = wordsIn(article.texts);
  return {
    found: true,
    view: {
      publishedLabel: ui.published, published, date: dateIn(language, published), blocks: ARTICLE.blocks.map((block) => fill(block, words)),
      reading: { path, title, summary, tags, back: { href: `${link('/')}#writing`, label: ui.backToWriting }, contact: { href: `${link('/')}#contact`, label: ui.discussSystem } },
    },
    seo: { ...LISTED, title: `${title} | ${SITE.name}`, description: summary, path, language, type: 'article', data: readingData(locale, { type: 'BlogPosting', url: SITE.origin + link(path), title, summary, tags, published }) },
  };
};

type Words = (index: number) => string;
const wordsIn = (texts: readonly string[]): Words => (index) => {
  const text = texts[index];
  if (text === undefined) throw new Error(`The article has no text ${index}.`);
  return text;
};

const fillLine = ({ text, slots }: Line<number>, words: Words): Line<string> => ({ text: words(text), slots });
/** One way of filling for each kind of block. A kind that is missing here stops the build. */
const FILL: { readonly [Kind in BlockKind]: (block: Block<number, Kind>, words: Words) => Block<string, Kind> } = {
  paragraph: (block, words) => ({ kind: 'paragraph', ...fillLine(block, words) }),
  heading: (block, words) => ({ kind: 'heading', ...fillLine(block, words) }),
  quote: (block, words) => ({ kind: 'quote', ...fillLine(block, words) }),
  list: ({ items }, words) => ({ kind: 'list', items: items.map((item) => fillLine(item, words)) }),
  code: (block) => block,
  table: ({ head, rows }, words) => ({ kind: 'table', head: head.map(words), rows: rows.map((row) => row.map((cell) => fillLine(cell, words))) }),
};
const fill = <Kind extends BlockKind>(block: Block<number, Kind>, words: Words): Block<string, Kind> => FILL[block.kind](block, words);

const dateIn = (language: Language, day: string): string =>
  new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day));
