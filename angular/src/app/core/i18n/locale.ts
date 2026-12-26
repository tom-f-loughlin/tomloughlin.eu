import { inject, Injectable } from '@angular/core';
import type { CanMatchFn, ResolveFn } from '@angular/router';
import type { Line } from '@content/article';
import { type ArgumentsOf, CONTENT, type MessageKey, type Messages } from '@content/content';
import { DEFAULT_LANGUAGE, isLanguage, pathIn, type Language } from '@content/languages';
import type { SitePath } from '@content/site';
import { type Part, partsOf, textOf } from './message';

/** The language and words of the page being built. */
export interface Locale {
  readonly language: Language;
  /** A message as plain text: text('home.hero.greeting'). A message with gaps also needs their values. */
  readonly text: <Key extends MessageKey>(key: Key, ...values: ArgumentsOf<Key, string | number>) => string;
  /** A message as parts, for a sentence with bold words, code or links. */
  readonly parts: (line: Line) => readonly Part[];
  /** The address of a page in this language. */
  readonly link: (path: SitePath) => string;
}

/** The locale of a language and its messages. */
export const localeOf = (language: Language, messages: Messages): Locale => ({
  language,
  text: (key, ...[values]) => textOf(partsOf(language, messages[key], values ?? {})),
  parts: ({ text, slots }) => partsOf(language, messages[text], slots),
  link: (path) => pathIn(language, path),
});

/** A day such as 2026-10-09, written the way the reader writes it. */
export const dateIn = (language: Language, day: string): string =>
  new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day));

/** Holds the locale of the current page. The router fills it before anything renders. */
@Injectable({ providedIn: 'root' })
export class LocaleStore {
  private read = (): Locale => { throw new Error('A page asked for its words before they were loaded. Its route needs resolve: { locale: loadLocale }.'); };

  current(): Locale { return this.read(); }

  async load(language: Language): Promise<Locale> {
    const locale = localeOf(language, await CONTENT[language]());
    this.read = () => locale;
    return locale;
  }
}

/** /de matches and /anything does not. English lives at the root, so /en does not match either. */
export const isTranslated: CanMatchFn = (_route, [first]) => isLanguage(first?.path) && first.path !== DEFAULT_LANGUAGE;

export const loadLocale: ResolveFn<Locale> = (route) => {
  const asked = route.paramMap.get('lang');
  return inject(LocaleStore).load(isLanguage(asked) ? asked : DEFAULT_LANGUAGE);
};
