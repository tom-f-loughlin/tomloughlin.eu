import type { Locale } from '@core/i18n/locale';
import { CASE_STUDIES } from '@content/case-studies';
import { CONTENT } from '@content/content';
import { type Language, LANGUAGES, pathIn } from '@content/languages';
import { ARTICLE } from '@content/article';
import { partsOf } from '@shared/reading/rich-text';
import { articlePage } from './article/article';
import { caseStudyPage, figureIn } from './case-study/case-study';
import { homePage } from './home/home';

const localeOf = async (language: Language): Promise<Locale> => ({ language, content: await CONTENT[language](), link: (path) => pathIn(language, path) });

describe.each(LANGUAGES)('pages in %s', (language) => {
  it('has a title, a description and its own address everywhere', async () => {
    const locale = await localeOf(language);
    for (const page of [homePage(locale), articlePage(locale, ARTICLE.slug), ...CASE_STUDIES.map((s) => caseStudyPage(locale, s.slug))]) {
      expect(page?.seo.title).toBeTruthy();
      expect(page?.seo.description.length).toBeGreaterThan(50);
      expect(page?.seo.data?.length).toBeGreaterThan(0);
    }
  });
  it('fills every line of the article', async () => {
    const page = articlePage(await localeOf(language), ARTICLE.slug);
    const lines = page?.view.blocks.flatMap((b) => (b.kind === 'code' ? [] : b.kind === 'list' ? b.items : b.kind === 'table' ? b.rows.flat() : [b])) ?? [];
    expect(lines.length).toBeGreaterThan(30);
    for (const line of lines) expect(partsOf(line.text, line.slots).length).toBeGreaterThan(0);
  });
});

it('has no page for an address nobody made', async () => {
  const locale = await localeOf('en');
  expect(caseStudyPage(locale, 'nothing')).toBeUndefined();
  expect(articlePage(locale, 'nothing')).toBeUndefined();
});
it('writes figures the way each language does', () => {
  expect(figureIn('en', { value: 35000, style: 'atLeast' })).toBe('35,000+');
  expect(figureIn('de', { value: 35000, style: 'atLeast' })).toBe('35.000+');
  expect(figureIn('en', { value: 0.25, style: 'gain' })).toBe('+25%');
});
