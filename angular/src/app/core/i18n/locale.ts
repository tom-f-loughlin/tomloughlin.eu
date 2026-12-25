import { inject, Injectable, signal } from '@angular/core';
import type { CanMatchFn, ResolveFn } from '@angular/router';
import { CONTENT, type Content } from '@content/content';
import { DEFAULT_LANGUAGE, isLanguage, pathIn, type Language } from '@content/languages';
import type { SitePath } from '@content/site';

/** The language and words of the page being built. */
export interface Locale {
  readonly language: Language;
  readonly content: Content;
  /** The address of a page in this language. */
  readonly link: (path: SitePath) => string;
}

/** Holds the locale of the current page. The router fills it before anything renders. */
@Injectable({ providedIn: 'root' })
export class LocaleStore {
  private readonly state = signal<Locale | null>(null);

  current(): Locale {
    const locale = this.state();
    if (!locale) throw new Error('A page asked for its words before they were loaded. Its route needs resolve: { locale: loadLocale }.');
    return locale;
  }

  async load(language: Language): Promise<Locale> {
    const locale: Locale = { language, content: await CONTENT[language](), link: (path) => pathIn(language, path) };
    this.state.set(locale);
    return locale;
  }
}

/** /de matches and /anything does not. English lives at the root, so /en does not match either. */
export const isTranslated: CanMatchFn = (_route, [first]) => isLanguage(first?.path) && first.path !== DEFAULT_LANGUAGE;

export const loadLocale: ResolveFn<Locale> = (route) => {
  const asked = route.paramMap.get('lang');
  return inject(LocaleStore).load(isLanguage(asked) ? asked : DEFAULT_LANGUAGE);
};
