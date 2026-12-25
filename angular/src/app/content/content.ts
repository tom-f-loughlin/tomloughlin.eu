import type en from './en.json';
import type { Language } from './languages';

/** Any English text of the home page. A misspelled or missing text stops the build. */
export type TextKey = keyof (typeof en)['home'];
export type StudySlug = keyof (typeof en)['studies'];
/** One language file. Every file must have the same shape as the English one. */
export interface Content {
  readonly home: Readonly<Record<TextKey, string>>;
  readonly ui: Readonly<Record<keyof (typeof en)['ui'], string>>;
  readonly studies: Readonly<Record<StudySlug, StudyText>>;
  readonly article: { readonly title: string; readonly summary: string; readonly tags: readonly string[]; readonly texts: readonly string[] };
}
export interface StudyText {
  readonly title: string; readonly summary: string; readonly client: string; readonly sector: string; readonly unit: string;
  readonly challenge: string; readonly approach: readonly string[]; readonly contribution: string; readonly result: string; readonly tags: readonly string[];
}

/** Each language is its own file, loaded only when a page in that language is built. */
export const CONTENT: Readonly<Record<Language, () => Promise<Content>>> = {
  en: () => import('./en.json').then((m) => m.default),
  cs: () => import('./cs.json').then((m) => m.default),
  de: () => import('./de.json').then((m) => m.default),
  fr: () => import('./fr.json').then((m) => m.default),
  es: () => import('./es.json').then((m) => m.default),
  it: () => import('./it.json').then((m) => m.default),
  nl: () => import('./nl.json').then((m) => m.default),
  pl: () => import('./pl.json').then((m) => m.default),
  sk: () => import('./sk.json').then((m) => m.default),
  pt: () => import('./pt.json').then((m) => m.default),
  da: () => import('./da.json').then((m) => m.default),
  ja: () => import('./ja.json').then((m) => m.default),
};
