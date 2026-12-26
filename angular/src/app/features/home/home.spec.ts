import { SERVICES } from '@content/portfolio';
import { found, localeIn } from '../../testing/render';
import { hockeyPage, homePage } from './home';

describe('the home page for search engines', () => {
  it('has a title of its own in English, and one made from the messages in other languages', async () => {
    expect(found(homePage(await localeIn('en'))).seo.title).toBe('Tom Loughlin, UI Systems Architect in Prague');
    const german = await localeIn('de'), { seo } = found(homePage(german));
    expect(seo.title).toBe(`Tom Loughlin, ${german.text('home.profile.jobTitle')}`);
    expect(seo.description).toContain(german.text('home.hero.role'));
  });
  it('says who Tom is and what he offers, in the language of the page', async () => {
    const german = await localeIn('de');
    const offers = SERVICES.map(({ name }) => ({ itemOffered: { name: german.text(name) } }));
    expect(found(homePage(german)).seo).toMatchObject({
      path: '/', type: 'profile', language: 'de',
      data: [{ '@type': 'WebSite', url: 'https://tomloughlin.eu/' }, { '@type': 'ProfilePage', url: 'https://tomloughlin.eu/de', inLanguage: 'de' }, { '@type': 'Person', name: 'Tom Loughlin', makesOffer: offers }],
    });
  });
});

it('gives the game its own address, title and picture, in English only', async () => {
  const locale = await localeIn('en'), game = found(hockeyPage(locale)).seo, home = found(homePage(locale)).seo;
  expect(game).toMatchObject({ listed: true, translated: false, path: '/hockey', image: { path: '/models/share.jpg' }, data: [{ '@type': 'VideoGame' }] });
  expect(game.title).not.toBe(home.title);
});
