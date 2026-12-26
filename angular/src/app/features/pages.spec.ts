import { type Locale, localeOf } from '@core/i18n/locale';
import { NO_PAGE, type Page } from '@core/page/page';
import { CASE_STUDIES } from '@content/case-studies';
import { CONTENT } from '@content/content';
import { type Language, LANGUAGES } from '@content/languages';
import { ARTICLE } from '@content/article';
import { articlePage } from './article/article';
import { caseStudyPage, figureIn } from './case-study/case-study';
import { homePage } from './home/home';

const localeIn = async (language: Language): Promise<Locale> => localeOf(language, await CONTENT[language]());
const found = <View>(page: Page<View> | typeof NO_PAGE): Page<View> => {
  if (!page.found) throw new Error('There is no page for this address.');
  return page;
};

describe.each(LANGUAGES)('pages in %s', (language) => {
  it('has a title, a description and its own address everywhere', async () => {
    const locale = await localeIn(language);
    for (const page of [homePage(locale), articlePage(locale, ARTICLE.slug), ...CASE_STUDIES.map((s) => caseStudyPage(locale, s.slug))]) {
      const { seo } = found<unknown>(page);
      if (!seo.listed) throw new Error(`${seo.title} is not listed.`);
      expect(seo.title).toBeTruthy();
      expect(seo.description.length).toBeGreaterThan(50);
      expect(seo.data.length).toBeGreaterThan(0);
    }
  });
  it('fills every line of the article', async () => {
    const { view } = found(articlePage(await localeIn(language), ARTICLE.slug));
    const lines = view.blocks.flatMap((b) => (b.kind === 'code' ? [] : b.kind === 'list' ? b.items : b.kind === 'table' ? b.rows.flatMap((row) => row.cells) : b.kind === 'heading' ? [] : [b.text]));
    expect(lines.length).toBeGreaterThan(30);
    for (const line of lines) expect(line.length).toBeGreaterThan(0);
  });
});

it('has no page for an address nobody made', async () => {
  const locale = await localeIn('en');
  expect(caseStudyPage(locale, 'nothing')).toBe(NO_PAGE);
  expect(articlePage(locale, 'nothing')).toBe(NO_PAGE);
});
it('writes figures the way each language does', () => {
  expect(figureIn('en', { value: 35000, style: 'atLeast' })).toBe('35,000+');
  expect(figureIn('de', { value: 35000, style: 'atLeast' })).toBe('35.000+');
  expect(figureIn('en', { value: 0.25, style: 'gain' })).toBe('+25%');
});
