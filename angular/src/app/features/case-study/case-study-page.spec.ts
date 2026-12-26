import { found, localeIn, one, render, textIn, textsIn } from '../../testing/render';
import { caseStudyPage } from './case-study';
import { CaseStudyPage } from './case-study-page';

const studyIn = async (language: 'en' | 'de') => {
  const { view } = found(caseStudyPage(await localeIn(language), 'industrial-ui-contract'));
  return { view, page: await render(CaseStudyPage, language, { view }) };
};

describe('the case study page', () => {
  it('names the client, the sector and the outcome', async () => {
    const { page, view } = await studyIn('en');
    expect(textsIn(page, '.facts dt')).toEqual(['Client', 'Sector', 'Outcome']);
    expect(textsIn(page, '.facts dd')).toEqual([view.text.client, view.text.sector, `35,000+${view.text.unit}`]);
    expect(textIn(page, '.eyebrow')).toBe(view.text.sector);
  });
  it('tells the story in order: challenge, approach, contribution and result', async () => {
    const { page, view } = await studyIn('en');
    expect(textsIn(page, '.story h2')).toEqual(['Challenge', 'Approach', 'My contribution', '35,000+']);
    expect(textsIn(page, '.story p')).toEqual([view.text.challenge, view.text.contribution, view.text.result]);
    expect(textsIn(page, '.story ol > li')).toEqual(view.text.approach);
  });
  it('has its labels and figures in the language of the reader', async () => {
    const { page } = await studyIn('de');
    expect(textsIn(page, '.facts dt')).toEqual(['Kunde', 'Branche', 'Ergebnis']);
    expect(textIn(page, '.numeral')).toBe('35.000+');
  });
  it('has the color of the study', async () => {
    const { page, view } = await studyIn('en');
    expect(one(page, 'main').getAttribute('style')).toContain(view.tint);
  });
});
