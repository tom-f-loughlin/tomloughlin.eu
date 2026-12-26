import type { NoView, Page } from '@core/page/page';
import type { Locale } from '@core/i18n/locale';
import { LISTED } from '@core/seo/seo';
import { type JsonLd, PERSON_ID, SITE_ID } from '@core/seo/structured-data';
import { DEFAULT_LANGUAGE } from '@content/languages';
import { SERVICES } from '@content/portfolio';
import { SITE } from '@content/site';

/** The sections take their words from the `t` pipe, so the home page has search data only. */
export const homePage = (locale: Locale): Page<NoView> => {
  const { title, description } = wordsFor(locale);
  return { found: true, view: {}, seo: { ...LISTED, title, description, path: '/', language: locale.language, type: 'profile', data: profile(locale, title, description) } };
};

/** The home page with the game open. It has its own title and picture for people who share it. */
export const hockeyPage = ({ language }: Locale): Page<NoView> => ({
  found: true,
  view: {},
  seo: {
    ...LISTED, title: 'You’re in goal: field hockey by Tom Loughlin', description: 'Five shots. Save three. A small 3D field hockey game in your browser.', path: '/hockey', language, translated: false,
    image: { path: '/models/share.jpg', width: 1200, height: 600, alt: 'A field hockey player runs at the goal, seen by the goalkeeper' },
  },
});

/** The English home page has its own title and text. The others are built from words that are already translated. */
const wordsFor = ({ language, content: { home } }: Locale): { title: string; description: string } =>
  language === DEFAULT_LANGUAGE
    ? { title: 'Tom Loughlin, UI Systems Architect in Prague', description: 'UI architecture audits, Angular modernization and agent-ready UI systems. 13+ years in production software. Irish, based in Prague, open to consulting.' }
    : { title: `Tom Loughlin, ${home['UI systems architect']}`, description: `${home['I take on complex UI systems and leave them easier to change, faster to use and safer to own.']} ${home['AI-native UI systems architect. Irish, based in Prague.']}` };

/** Who Tom is, in the words of the page, for the knowledge panels of search engines. */
const profile = ({ language, link, content: { home } }: Locale, title: string, description: string): readonly JsonLd[] => [
  { '@type': 'WebSite', ...SITE_ID, url: `${SITE.origin}/`, name: SITE.name, publisher: PERSON_ID },
  { '@type': 'ProfilePage', '@id': `${SITE.origin}${link('/')}#page`, url: SITE.origin + link('/'), name: title, inLanguage: language, isPartOf: SITE_ID, mainEntity: PERSON_ID },
  {
    '@type': 'Person', ...PERSON_ID, name: SITE.name, jobTitle: home['UI systems architect'], description, url: `${SITE.origin}/`, image: `${SITE.origin}/brand/tom-loughlin.jpg`,
    nationality: { '@type': 'Country', name: 'Ireland' },
    address: { '@type': 'PostalAddress', addressLocality: 'Prague', addressCountry: 'CZ' },
    worksFor: [{ '@type': 'Organization', name: 'Workday' }, { '@type': 'Organization', name: 'Hysch' }],
    knowsAbout: ['UI architecture', 'Frontend architecture', 'Angular', 'React', 'RxJS', 'TypeScript', 'Kotlin', 'Flutter', 'Design systems', 'Agent-ready UI', 'A2UI'],
    sameAs: ['https://www.linkedin.com/in/tom-loughlin-9a8ab459/', 'https://github.com/tom-f-loughlin'],
    makesOffer: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: home[s.name], description: home[s.summary] } })),
  },
];
