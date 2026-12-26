import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { LANGUAGES, pathIn, type Language } from '@content/languages';
import { SITE, type SitePath } from '@content/site';
import type { JsonLd } from './structured-data';

interface PageText { readonly title: string; readonly description: string; readonly language: Language }
/** A page search engines may list. */
export interface ListedSeo extends PageText {
  readonly listed: true;
  /** The address in English, such as '/writing/x'. */
  readonly path: SitePath;
  /** False for a page that exists in English only. */
  readonly translated: boolean;
  readonly type: 'website' | 'article' | 'profile';
  readonly image: { readonly path: SitePath; readonly width: number; readonly height: number; readonly alt: string };
  readonly data: readonly JsonLd[];
}
/** A page that must not be listed has no address to give. */
export type PageSeo = ListedSeo | (PageText & { readonly listed: false });

/** What most listed pages share. A page names only what is different. */
export const LISTED = {
  listed: true, translated: true, type: 'website', data: [],
  image: { path: '/brand/social-card.png', width: 1200, height: 630, alt: 'Tom Loughlin, UI systems architect in Prague' },
} as const satisfies Partial<ListedSeo>;

/** Link previews want a country too. */
const OG_LOCALE: Readonly<Record<Language, string>> = { en: 'en_IE', cs: 'cs_CZ', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', it: 'it_IT', nl: 'nl_NL', pl: 'pl_PL', sk: 'sk_SK', pt: 'pt_PT', da: 'da_DK', ja: 'ja_JP' };

/** Writes everything search engines and link previews read into the head of the page. */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  describe(page: PageSeo): void {
    // nothing of the page before this one may stay
    this.document.head.querySelectorAll('[data-seo], meta[name="robots"], meta[name="twitter:card"], meta[property^="og:"]').forEach((old) => old.remove());
    this.document.documentElement.lang = page.language;
    this.title.setTitle(page.title);
    this.name('description', page.description);
    if (!page.listed) { this.name('robots', 'noindex'); return; }

    const url = SITE.origin + pathIn(page.language, page.path), { image } = page;
    for (const [property, content] of Object.entries({
      'og:type': page.type, 'og:site_name': SITE.name, 'og:url': url, 'og:title': page.title, 'og:description': page.description, 'og:locale': OG_LOCALE[page.language],
      'og:image': SITE.origin + image.path, 'og:image:width': String(image.width), 'og:image:height': String(image.height), 'og:image:alt': image.alt,
    })) this.meta.updateTag({ property, content });
    this.name('twitter:card', 'summary_large_image');

    this.link('canonical', url);
    if (page.translated) {
      this.link('alternate', SITE.origin + page.path, 'x-default');
      for (const language of LANGUAGES) this.link('alternate', SITE.origin + pathIn(language, page.path), language);
    }
    if (page.data.length) {
      const script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', '');
      // "<" is written as a code, so no text can end the script early
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': page.data }).replaceAll('<', '\\u003c');
      this.document.head.appendChild(script);
    }
  }

  private name(name: string, content: string): void { this.meta.updateTag({ name, content }); }
  private link(rel: string, href: string, hreflang = ''): void {
    const link = this.document.createElement('link');
    link.rel = rel; link.href = href; link.setAttribute('data-seo', '');
    if (hreflang) link.hreflang = hreflang;
    this.document.head.appendChild(link);
  }
}
