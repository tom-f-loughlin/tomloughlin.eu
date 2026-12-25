import type { StudySlug } from './content';

/** What is the same in every language: order, figures and color. The words are in the language files. */
export interface CaseStudy {
  readonly slug: StudySlug;
  readonly figure: { readonly value: number; readonly style: 'atLeast' | 'gain' };
  readonly tint: string;
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  { slug: 'industrial-ui-contract', figure: { value: 35000, style: 'atLeast' }, tint: '#e8c48a' },
  { slug: 'offline-retail-sync', figure: { value: 300, style: 'atLeast' }, tint: '#8fd6c4' },
  { slug: 'reactive-healthcare-performance', figure: { value: 0.25, style: 'gain' }, tint: '#9db8ff' },
];
