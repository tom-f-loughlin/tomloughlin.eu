import type { SitePath } from './site';

/** Every language the site speaks. English has no prefix in the address. */
export const LANGUAGES = ['en', 'cs', 'de', 'fr', 'es', 'it', 'nl', 'pl', 'sk', 'pt', 'da', 'ja'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE = 'en' satisfies Language;
export const TRANSLATIONS = LANGUAGES.filter((l) => l !== DEFAULT_LANGUAGE);

/** Takes anything, because an address can hold anything. */
export const isLanguage = (value: unknown): value is Language => LANGUAGES.some((l) => l === value);

/** '/writing/x' in German is '/de/writing/x'. The home page has no slash at the end. */
export const pathIn = (language: Language, path: SitePath): string => (language === DEFAULT_LANGUAGE ? path : `/${language}${path === '/' ? '' : path}`);

/** 'de' → 'Deutsch', each language in its own words. */
export const nameOf = (language: Language): string => {
  const name = new Intl.DisplayNames([language], { type: 'language' }).of(language) ?? language;
  return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
};
