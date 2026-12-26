import { IntlMessageFormat } from 'intl-messageformat';
import type { Slot } from '@content/article';
import type { Language } from '@content/languages';

/** A piece of a formatted message: words, or the code or link that filled a gap. */
export type Part = { readonly text: string; readonly bold: boolean } | Slot;

/** 'A <strong>bold</strong> word and {resolve}' as parts, so no translation is ever read as HTML. The only place that knows the ICU library. */
export const partsOf = (language: Language, message: string, values: Readonly<Record<string, string | number | Slot>>): readonly Part[] =>
  new IntlMessageFormat(message, language)
    .formatToParts<Part>({ ...values, strong: (inside) => inside.map((piece) => (typeof piece === 'string' ? { text: piece, bold: true } : piece)) })
    .map(({ value }) => (typeof value === 'string' ? { text: value, bold: false } : value));

/** The same message without its markup, for titles, labels and attributes. */
export const textOf = (parts: readonly Part[]): string => parts.map((part) => ('text' in part ? part.text : 'code' in part ? part.code : part.label)).join('');
