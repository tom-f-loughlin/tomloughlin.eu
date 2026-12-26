import { SITE } from '@content/site';
import type { Locale } from '../i18n/locale';

/** One schema.org object. */
export type JsonLd = Readonly<Record<string, unknown>>;

export const PERSON_ID = { '@id': `${SITE.origin}/#tom` } as const;
export const SITE_ID = { '@id': `${SITE.origin}/#site` } as const;
/** The name is repeated here because search engines read it from the page itself. */
export const AUTHOR = { '@type': 'Person', ...PERSON_ID, name: SITE.name, url: `${SITE.origin}/` } as const;

interface ReadingText { readonly url: string; readonly title: string; readonly summary: string; readonly tags: readonly string[] }
/** A case study is an 'Article' without a date. The article is a 'BlogPosting' and has one. */
export type ReadingData = ReadingText & ({ readonly type: 'Article' } | { readonly type: 'BlogPosting'; readonly published: string });

/** A case study or article, and the way back to the home page. */
export const readingData = ({ language, link }: Locale, page: ReadingData): readonly JsonLd[] => [
  {
    '@type': page.type, '@id': `${page.url}#article`, headline: page.title, description: page.summary, url: page.url, mainEntityOfPage: page.url, inLanguage: language,
    author: AUTHOR, publisher: PERSON_ID, isPartOf: SITE_ID, image: `${SITE.origin}/brand/social-card.png`, keywords: page.tags.join(', '),
    ...(page.type === 'BlogPosting' ? { datePublished: page.published } : {}),
  },
  {
    '@type': 'BreadcrumbList',
    itemListElement: [{ '@type': 'ListItem', position: 1, name: SITE.name, item: SITE.origin + link('/') }, { '@type': 'ListItem', position: 2, name: page.title, item: page.url }],
  },
];
