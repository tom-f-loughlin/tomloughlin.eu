import type { Meta } from '@storybook/angular-vite';
import { pageStory } from '../../../../.storybook/page';
import { caseStudyPage } from './case-study';
import { CaseStudyPage } from './case-study-page';

export default { component: CaseStudyPage } satisfies Meta<CaseStudyPage>;

export const IndustrialUiContract = pageStory(caseStudyPage, 'industrial-ui-contract');
export const OfflineRetailSync = pageStory(caseStudyPage, 'offline-retail-sync');
export const ReactiveHealthcarePerformance = pageStory(caseStudyPage, 'reactive-healthcare-performance');
