import type { TextKey } from './content';

/** What is the same in every language: order, figures and color. The words are in the language files, under `caseStudy` and the id. */
export interface CaseStudy {
  readonly slug: string;
  readonly id: 'industrialUiContract' | 'offlineRetailSync' | 'reactiveHealthcarePerformance';
  readonly figure: { readonly value: number; readonly style: 'atLeast' | 'gain' };
  readonly tint: string;
  readonly tags: readonly TextKey[];
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: 'industrial-ui-contract', id: 'industrialUiContract', figure: { value: 35000, style: 'atLeast' }, tint: '#e8c48a',
    tags: ['common.technology.angular', 'caseStudy.industrialUiContract.tag.dotnetInterop', 'caseStudy.industrialUiContract.tag.typedContracts', 'caseStudy.industrialUiContract.tag.hardware'],
  },
  {
    slug: 'offline-retail-sync', id: 'offlineRetailSync', figure: { value: 300, style: 'atLeast' }, tint: '#8fd6c4',
    tags: ['common.technology.angular', 'caseStudy.offlineRetailSync.tag.webWorkers', 'caseStudy.offlineRetailSync.tag.offlineFirst', 'caseStudy.offlineRetailSync.tag.pwa'],
  },
  {
    slug: 'reactive-healthcare-performance', id: 'reactiveHealthcarePerformance', figure: { value: 0.25, style: 'gain' }, tint: '#9db8ff',
    tags: ['common.technology.angular', 'caseStudy.reactiveHealthcarePerformance.tag.rxjs', 'caseStudy.reactiveHealthcarePerformance.tag.performance', 'caseStudy.reactiveHealthcarePerformance.tag.leadership'],
  },
];
