import type { Locale } from '@core/i18n/locale';
import { NO_PAGE, type PageOf } from '@core/page/page';
import { LISTED } from '@core/seo/seo';
import { readingData } from '@core/seo/structured-data';
import { CASE_STUDIES, type CaseStudy } from '@content/case-studies';
import type { Content, StudyText } from '@content/content';
import type { Language } from '@content/languages';
import { SITE } from '@content/site';
import type { Reading } from '@shared/reading/reading-layout';

export interface CaseStudyView { readonly reading: Reading; readonly text: StudyText; readonly ui: Content['ui']; readonly figure: string; readonly tint: string }

export const caseStudyPage: PageOf<CaseStudyView> = (locale: Locale, slug) => {
  const study = CASE_STUDIES.find((s) => s.slug === slug);
  if (!study) return NO_PAGE;
  const { language, link, content: { ui, studies } } = locale, text = studies[study.slug], path = `/case-studies/${study.slug}` as const;
  return {
    found: true,
    view: {
      text, ui, tint: study.tint, figure: figureIn(language, study.figure),
      reading: { path, title: text.title, summary: text.summary, tags: text.tags, back: { href: `${link('/')}#work`, label: ui.backToWork }, contact: { href: `${link('/')}#contact`, label: ui.discussWork } },
    },
    seo: { ...LISTED, title: `${text.title} | ${SITE.name}`, description: text.summary, path, language, type: 'article', data: readingData(locale, { type: 'Article', url: SITE.origin + link(path), title: text.title, summary: text.summary, tags: text.tags }) },
  };
};

type Figure = CaseStudy['figure'];
/** One way of writing for each style of figure. */
const WRITE: Readonly<Record<Figure['style'], (language: Language, value: number) => string>> = {
  atLeast: (language, value) => `${new Intl.NumberFormat(language).format(value)}+`,
  gain: (language, value) => `+${new Intl.NumberFormat(language, { style: 'percent' }).format(value)}`,
};

/** 35000 is '35,000+' in English and '35.000+' in German. 0.25 is '+25%' and '+25 %'. */
export const figureIn = (language: Language, { value, style }: Figure): string => WRITE[style](language, value);
