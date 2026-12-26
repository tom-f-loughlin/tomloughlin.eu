import type { Meta } from '@storybook/angular-vite';
import type { StudySlug } from '@content/content';
import { withLocale } from '../../../../.storybook/page';
import { caseStudyPage } from './case-study';
import { CaseStudyPage } from './case-study-page';

export default { component: CaseStudyPage } satisfies Meta<CaseStudyPage>;

const study = (slug: StudySlug) => withLocale((locale) => ({ view: caseStudyPage(locale, slug)?.view }));

export const IndustrialUiContract = study('industrial-ui-contract');
export const OfflineRetailSync = study('offline-retail-sync');
export const ReactiveHealthcarePerformance = study('reactive-healthcare-performance');
