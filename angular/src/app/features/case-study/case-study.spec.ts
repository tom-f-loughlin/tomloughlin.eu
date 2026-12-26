import { CASE_STUDIES } from '@content/case-studies';
import { found, localeIn, wordsOf } from '../../testing/render';
import { caseStudyPage, figureIn } from './case-study';

it('writes figures the way each language does', () => {
  expect(figureIn('en', { value: 35000, style: 'atLeast' })).toBe('35,000+');
  expect(figureIn('de', { value: 35000, style: 'atLeast' })).toBe('35.000+');
  expect(figureIn('en', { value: 0.25, style: 'gain' })).toBe('+25%');
  expect(wordsOf(figureIn('de', { value: 0.25, style: 'gain' }))).toBe('+25 %');
});

describe('a case study', () => {
  it.each(CASE_STUDIES)('$slug has words of its own for every part', async ({ slug, tint }) => {
    const { view } = found(caseStudyPage(await localeIn('en'), slug)), { client, sector, unit, challenge, approach, contribution, result } = view.text;
    const words = [client, sector, unit, challenge, ...approach, contribution, result];
    expect(words.length).toBe(9);
    expect(new Set(words).size).toBe(words.length);
    expect(view.tint).toBe(tint);
  });
  it('shows the figure of its own work', async () => {
    const locale = await localeIn('en');
    expect(CASE_STUDIES.map(({ slug }) => found(caseStudyPage(locale, slug)).view.figure)).toEqual(['35,000+', '300+', '+25%']);
  });
  it('leads back to the work and contact parts of the home page in the same language', async () => {
    const { reading } = found(caseStudyPage(await localeIn('cs'), 'offline-retail-sync')).view;
    expect(reading).toMatchObject({ path: '/case-studies/offline-retail-sync', back: { href: '/cs#work' }, contact: { href: '/cs#contact' } });
  });
  it('is an article without a date for search engines', async () => {
    const { seo } = found(caseStudyPage(await localeIn('cs'), 'offline-retail-sync'));
    expect(seo).toMatchObject({ path: '/case-studies/offline-retail-sync', language: 'cs', type: 'article', data: [{ '@type': 'Article', url: 'https://tomloughlin.eu/cs/case-studies/offline-retail-sync' }, {}] });
    expect(JSON.stringify(seo)).not.toContain('datePublished');
  });
});
