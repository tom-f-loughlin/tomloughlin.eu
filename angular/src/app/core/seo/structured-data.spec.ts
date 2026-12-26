import { localeIn } from '../../testing/render';
import { readingData } from './structured-data';

const page = { url: 'https://tomloughlin.eu/de/writing/x', title: 'A story', summary: 'What it is about.', tags: ['One', 'Two'] };

describe('the data of a page made for reading', () => {
  it('says what it is, in which language and who wrote it', async () => {
    const [article] = readingData(await localeIn('de'), { ...page, type: 'BlogPosting', published: '2026-10-09' });
    expect(article).toMatchObject({ '@type': 'BlogPosting', headline: 'A story', url: page.url, inLanguage: 'de', keywords: 'One, Two', datePublished: '2026-10-09', author: { name: 'Tom Loughlin' } });
  });
  it('gives a case study no date', async () => {
    const [study] = readingData(await localeIn('en'), { ...page, type: 'Article' });
    expect(study).toMatchObject({ '@type': 'Article' });
    expect(study).not.toHaveProperty('datePublished');
  });
  it('leads back to the home page in the same language', async () => {
    const [, crumbs] = readingData(await localeIn('de'), { ...page, type: 'Article' });
    expect(crumbs).toMatchObject({ '@type': 'BreadcrumbList', itemListElement: [{ position: 1, item: 'https://tomloughlin.eu/de' }, { position: 2, name: 'A story', item: page.url }] });
  });
});
