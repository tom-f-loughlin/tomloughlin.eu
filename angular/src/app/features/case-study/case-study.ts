import type { Locale } from '@core/i18n/locale';
import { NO_PAGE, type PageOf } from '@core/page/page';
import { LISTED } from '@core/seo/seo';
import { readingData } from '@core/seo/structured-data';
import { CASE_STUDIES, type CaseStudy } from '@content/case-studies';
import type { Language } from '@content/languages';
import { SITE } from '@content/site';
import type { Reading } from '@shared/reading/reading-layout';

export interface CaseStudyText { readonly client: string; readonly sector: string; readonly unit: string; readonly challenge: string; readonly approach: readonly string[]; readonly contribution: string; readonly result: string }
export interface CaseStudyView { readonly reading: Reading; readonly text: CaseStudyText; readonly figure: string; readonly tint: string }

export const caseStudyPage: PageOf<CaseStudyView> = (locale: Locale, slug) => {
  const study = CASE_STUDIES.find((s) => s.slug === slug);
  if (!study) return NO_PAGE;
  const { language, link, text } = locale, path = `/case-studies/${study.slug}` as const;
  const title = text(`caseStudy.${study.id}.title`), summary = text(`caseStudy.${study.id}.summary`), tags = study.tags.map((tag) => text(tag));
  return {
    found: true,
    view: {
      text: wordsOf(locale, study), tint: study.tint, figure: figureIn(language, study.figure),
      reading: { path, title, summary, tags, back: { href: `${link('/')}#work`, label: text('caseStudy.page.back') }, contact: { href: `${link('/')}#contact`, label: text('caseStudy.page.contact') } },
    },
    seo: { ...LISTED, title: `${title} | ${SITE.name}`, description: summary, path, language, type: 'article', data: readingData(locale, { type: 'Article', url: SITE.origin + link(path), title, summary, tags }) },
  };
};

const wordsOf = ({ text }: Locale, { id }: CaseStudy): CaseStudyText => ({
  client: text(`caseStudy.${id}.client`), sector: text(`caseStudy.${id}.sector`), unit: text(`caseStudy.${id}.unit`), challenge: text(`caseStudy.${id}.challenge`),
  approach: [text(`caseStudy.${id}.approach.1`), text(`caseStudy.${id}.approach.2`), text(`caseStudy.${id}.approach.3`)],
  contribution: text(`caseStudy.${id}.contribution`), result: text(`caseStudy.${id}.result`),
});

type Figure = CaseStudy['figure'];
/** One way of writing for each style of figure. */
const WRITE: Readonly<Record<Figure['style'], (language: Language, value: number) => string>> = {
  atLeast: (language, value) => `${new Intl.NumberFormat(language).format(value)}+`,
  gain: (language, value) => `+${new Intl.NumberFormat(language, { style: 'percent' }).format(value)}`,
};

/** 35000 is '35,000+' in English and '35.000+' in German. 0.25 is '+25%' and '+25 %'. */
export const figureIn = (language: Language, { value, style }: Figure): string => WRITE[style](language, value);
