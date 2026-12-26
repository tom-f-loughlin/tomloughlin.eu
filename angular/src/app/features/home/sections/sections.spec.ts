import type { Type } from '@angular/core';
import { ARTICLE } from '@content/article';
import { hrefsIn, localeIn, nameFor, one, render, textIn, textsIn, wordsOf } from '../../../testing/render';
import { About } from './about/about';
import { AgentsDialog } from './agents-dialog/agents-dialog';
import { BriefDialog } from './brief-dialog/brief-dialog';
import { Career } from './career/career';
import { Chat } from './chat/chat';
import { Contact } from './contact/contact';
import { Hero } from './hero/hero';
import { HockeyDialog } from './hockey-dialog/hockey-dialog';
import { Impact } from './impact/impact';
import { Method } from './method/method';
import { PlaceDialog } from './place-dialog/place-dialog';
import { QuestDialog } from './quest-dialog/quest-dialog';
import { SearchDialog } from './search-dialog/search-dialog';
import { Services } from './services/services';
import { SiteHeader } from './site-header/site-header';
import { Words } from './words/words';
import { Work } from './work/work';
import { Writing } from './writing/writing';

/** `hooks` are the ids that public/stage.js, home.css and the links of the page look up. Without one of them the script stops halfway, and nothing else says so. */
interface Section { readonly name: string; readonly component: Type<unknown>; readonly hooks: string }

const SECTIONS: readonly Section[] = [
  { name: 'site header', component: SiteHeader, hooks: 'nav navLoc find menu menuLoc' },
  { name: 'hero', component: Hero, hooks: 'top sky skyfx hud hudA hudB copy0 hi goWork go30 lnote where whereP whereL whereT hour now dial clk' },
  { name: 'impact', component: Impact, hooks: 'impact' },
  { name: 'services', component: Services, hooks: 'start ask1 sol ans sys sysT bf af' },
  { name: 'method', component: Method, hooks: 'method loop chk chkT chkL brk run' },
  { name: 'work', component: Work, hooks: 'work deck stg world fh lab caseO case0 dotsT dotsB case1 storesT storesB case2 rxT rxB wb tabO tab0 tab1 tab2' },
  { name: 'about', component: About, hooks: 'about card pic me d20 d20c d20t toon ph cap capT back' },
  { name: 'career', component: Career, hooks: 'career skT sk roles' },
  { name: 'words', component: Words, hooks: 'words goo qW qs qM qBy qF qRail qAll' },
  { name: 'writing', component: Writing, hooks: 'writing ask rows res' },
  { name: 'contact', component: Contact, hooks: 'contact f fm fn fc ft fb mail mailb open copy line fmenu qc' },
  { name: 'search dialog', component: SearchDialog, hooks: 'pal pq pl' },
  { name: 'place dialog', component: PlaceDialog, hooks: 'place cc lg aiF aiQ aiGo aiT' },
  { name: 'brief dialog', component: BriefDialog, hooks: 'brief bfB' },
  { name: 'agents dialog', component: AgentsDialog, hooks: 'agents agHi agUrl' },
  { name: 'quest dialog', component: QuestDialog, hooks: 'log lgB' },
  { name: 'hockey dialog', component: HockeyDialog, hooks: 'rink lvl sb sbS sbL sbM pitch ice3 ice iceT iceS iceB' },
  { name: 'chat', component: Chat, hooks: 'tqB tq tqX tqL tqS tqF tqI tqG tqN' },
];

it.each(SECTIONS)('the $name has every id the script, styles and links look up, once', async ({ component, hooks }) => {
  const section = await render(component);
  expect(hooks.split(' ').filter((id) => section.querySelectorAll(`[id="${id}"]`).length !== 1)).toEqual([]);
});

/** The parts with a heading in two halves, by the name they have in the keys of the messages. */
const HEADINGS = [['impact', Impact], ['services', Services], ['method', Method], ['work', Work], ['about', About], ['career', Career], ['words', Words], ['writing', Writing], ['contact', Contact], ['brief', BriefDialog]] as const;
it.each(HEADINGS)('the %s part has one heading, in the language of the reader, with its second half set apart', async (name, component) => {
  const { text } = await localeIn('de'), section = await render(component, 'de');
  const lead = text(`home.${name}.title.lead`), emphasis = text(`home.${name}.title.emphasis`);
  expect(textsIn(section, 'h2')).toEqual([`${lead} ${emphasis}`]);
  expect(textIn(section, 'h2 > i')).toBe(emphasis);
});

it.each([
  ['search', SearchDialog, 'en', 'Search or ask', 'Close'],
  ['place', PlaceDialog, 'en', 'Change place or language', 'Close'],
  ['agents', AgentsDialog, 'en', 'For AI agents', 'Close'],
  ['quest', QuestDialog, 'en', 'Quest log', 'Close'],
  ['hockey', HockeyDialog, 'en', 'You’re in goal', 'Close'],
  ['place', PlaceDialog, 'de', 'Ort oder Sprache ändern', 'Schließen'],
] as const)('the %s dialog is closed, and has a name and a close button', async (_part, component, language, name, close) => {
  const dialog = one(await render(component, language), 'dialog');
  expect(nameFor(dialog)).toBe(name);
  expect(dialog.hasAttribute('open')).toBe(false);
  expect(textIn(dialog, 'button.x[data-x]')).toBe(close);
});

describe('the site header', () => {
  it('leads to the parts of the page, and to all of them from the menu', async () => {
    const header = await render(SiteHeader);
    expect(hrefsIn(header, 'a.l')).toEqual(['#start', '#work', '#about', '#career', '#writing']);
    expect(hrefsIn(header, '#menu a')).toEqual(['#start', '#work', '#about', '#career', '#method', '#words', '#writing']);
    expect(hrefsIn(header, '.cta')).toEqual(['#contact']);
  });
  it('names its picture buttons', async () => {
    const header = await render(SiteHeader, 'de'), { text } = await localeIn('de');
    expect(nameFor(one(header, '#navLoc'))).toBe(text('home.navigation.placeAndLanguage'));
    expect(nameFor(one(header, '#find'))).toBe(text('home.navigation.search'));
  });
  it('can stop all motion and open the short version', async () => { expect(textsIn(await render(SiteHeader), '#menu .mo, #menu [data-do=brief]')).toEqual(['In 30 seconds', 'Pause motion']); });
});

describe('the hero', () => {
  it('says who Tom is, with a space between the halves of the line', async () => {
    const hero = await render(Hero), { text } = await localeIn('en');
    expect(textIn(hero, 'h1')).toBe('Tom Loughlin');
    expect(textIn(hero, '.tag')).toBe(`${text('home.hero.tagline.lead')} ${text('home.hero.tagline.emphasis')}`);
    expect(hrefsIn(hero, '#goWork')).toEqual(['#work']);
  });
  it('explains the headline in English, and shows no English sentence in another language', async () => {
    expect(textIn(await render(Hero), '.promise')).toMatch(/^Code is a craft\./);
    expect(textsIn(await render(Hero, 'de'), '.promise')).toEqual([]);
  });
  it('lets a keyboard and a screen reader change the time', async () => {
    const dial = one(await render(Hero), '[role=slider]');
    expect(nameFor(dial)).toMatch(/^Time in Prague/);
    expect(dial.getAttribute('tabindex')).toBe('0');
    expect([dial.getAttribute('aria-valuemin'), dial.getAttribute('aria-valuemax')]).toEqual(['0', '1439']);
  });
});

it('the impact figures count up to the number they show', async () => {
  const figures = [...(await render(Impact)).querySelectorAll('.nums .n')], english = new Intl.NumberFormat('en');
  expect(figures.map((figure) => wordsOf(figure.textContent))).toEqual(['13+', '35,000', '300+', '+45%', '0.5M', '14']);
  const targets = figures.map((figure) => `${figure.getAttribute('data-p')}${english.format(Number(figure.getAttribute('data-v')))}${figure.getAttribute('data-u')}`);
  expect(targets).toEqual(figures.map((figure) => wordsOf(figure.textContent)));
});

describe('the services', () => {
  it('give five principles, each with a reason and a proof', async () => {
    const principles = [...(await render(Services)).querySelectorAll('.cons > li')];
    expect(principles.length).toBe(5);
    for (const principle of principles) {
      expect(textIn(principle, 'h4')).not.toBe('');
      expect(new Set(textsIn(principle, 'p')).size).toBe(2);
    }
  });
  it('start with the system after the work', async () => {
    const services = await render(Services);
    expect([...services.querySelectorAll('[aria-label=Compare] button')].map((button) => [wordsOf(button.textContent), button.getAttribute('aria-pressed')])).toEqual([['Before', 'false'], ['After', 'true']]);
  });
});

it('the method has four steps, in order', async () => { expect(textsIn(await render(Method), '.steps h3')).toEqual(['Audit', 'Encode', 'Delegate', 'Verify']); });

describe('the work', () => {
  it('links to each case study in the language of the reader', async () => {
    const paths = ['/case-studies/industrial-ui-contract', '/case-studies/offline-retail-sync', '/case-studies/reactive-healthcare-performance'];
    expect(hrefsIn(await render(Work, 'en'), 'article a')).toEqual(paths);
    expect(hrefsIn(await render(Work, 'de'), 'article a')).toEqual(paths.map((path) => `/de${path}`));
  });
  it('writes the same figure on the overview and on the case', async () => {
    const work = await render(Work, 'de');
    expect(textsIn(work, '.ovg b')).toEqual(['35.000+', '300+', '+25%']);
    expect(textsIn(work, 'article .big')).toEqual(textsIn(work, '.ovg b'));
  });
  it('starts on the overview', async () => {
    const work = await render(Work);
    expect(textsIn(work, '#wb button').length).toBe(4);
    expect([...work.querySelectorAll('#wb [aria-current=true]')].map(({ id }) => id)).toEqual(['tabO']);
  });
});

describe('the about part', () => {
  it('shows Tom, and the figures the way the language writes them', async () => {
    const about = await render(About, 'de');
    expect(nameFor(one(about, 'img'))).toMatch(/^Porträt von Tom Loughlin/);
    expect(textsIn(about, '.ps dd')).toContain('35.000');
    expect(textsIn(about, '.facts dt').length).toBe(4);
  });
  it('opens the game, and names the die', async () => {
    const about = await render(About);
    expect(one(about, '#game').getAttribute('data-do')).toBe('hockey');
    expect(nameFor(one(about, '#d20'))).toBe('Roll the twenty-sided die');
  });
});

it('the career part says out loud which skill was chosen', async () => {
  const career = await render(Career);
  expect(textIn(career, '#skT[aria-live=polite]')).not.toBe('');
  expect(nameFor(one(career, '#sk[role=group]'))).toBe('Skills');
});

it('the jobs are on the page in the language of the reader, the first one open', async () => {
  const english = await render(Career), german = await render(Career, 'de');
  expect(textsIn(english, '.job time')).toEqual(['2022 to now', '2023 to now', '2020 to 2022', '2019 to 2020', '2017 to 2019', '2015 to 2016']);
  expect(textsIn(german, '.job time').slice(0, 3)).toEqual(['2022–heute', '2023–heute', '2020–2022']);
  expect([...english.querySelectorAll('.job')].map((job) => job.classList.contains('open'))).toEqual([true, false, false, false, false, false]);
  expect(textIn(english, '#rp1 .tg')).toBe('Skills used: Privacy, Mobile');
  // stage.js finds the jobs of a skill by its place in the row
  const names = textsIn(english, '#sk button');
  for (const job of english.querySelectorAll('.job')) expect(textIn(job, '.tg')).toBe(`Skills used: ${(job.getAttribute('data-s') ?? '').split(' ').map((place) => names[Number(place)]).join(', ')}`);
});

it('every recommendation is on the page, with its best words marked', async () => {
  const words = await render(Words);
  expect(textsIn(words, '#qAll figure')).toHaveLength(7);
  expect(textsIn(words, '#qAll strong').every((best) => best.length > 20)).toBe(true);
  expect(textIn(words, '#qM')).toBe('“His exceptional drive and architectural vision make him a standout engineer.”');
  expect(textIn(await render(Words, 'de'), '#qM')).toMatch(/^„Sein außergewöhnlicher Antrieb .+“$/);
});

it('writes dates, numbers and the language name the way the reader does', async () => {
  expect(textIn(await render(Writing, 'de'), 'time')).toBe('9. Oktober 2026');
  expect(textIn(await render(Hero, 'de'), '#whereT')).toBe('Deutsch');
  expect(textsIn(await render(Impact, 'de'), '.nums .n')).toContain('0,5M');
});

it('every service is on the page, and the first one shows', async () => {
  const services = await render(Services);
  expect(textsIn(services, '#ask1 button')).toHaveLength(4);
  expect([...services.querySelectorAll('.solin')].map((panel) => panel.hasAttribute('hidden'))).toEqual([false, true, true, true]);
});

it('the kind words can be shown in full', async () => {
  const words = await render(Words);
  expect(one(words, '#qF').getAttribute('aria-pressed')).toBe('false');
  expect(nameFor(one(words, '#qRail[role=tablist]'))).toBe('Choose a recommendation');
});

describe('the writing part', () => {
  it('leads to the article in the language of the reader, with its real date', async () => {
    const writing = await render(Writing, 'fr'), { text } = await localeIn('fr');
    expect(hrefsIn(writing, 'h3 ~ a')).toEqual([`/fr/writing/${ARTICLE.slug}`]);
    expect(textIn(writing, 'h3')).toBe(text('article.closedWorlds.title'));
    expect(one(writing, 'time').getAttribute('datetime')).toBe(ARTICLE.published);
  });
  it('keeps the registry in a part that opens', async () => { expect(one(await render(Writing), 'details.fold').querySelectorAll('#ask, #rows, output#res').length).toBe(3); });
});

describe('the contact part', () => {
  it('has a label on every field, and needs only a message and a name', async () => {
    const fields = [...(await render(Contact)).querySelectorAll('form :is(input, select, textarea)')];
    expect(fields.map(({ id }) => id)).toEqual(['fm', 'fn', 'fc', 'ft', 'fb']);
    for (const field of fields) expect(field.closest('label')).toBeTruthy();
    expect(fields.filter((field) => field.hasAttribute('required')).map(({ id }) => id)).toEqual(['fm', 'fn']);
  });
  it('gives other ways to reach Tom', async () => {
    expect(hrefsIn(await render(Contact), '.cl a')).toEqual(['mailto:tom.f.loughlin@gmail.com', 'https://www.linkedin.com/in/tom-loughlin-9a8ab459/', 'https://github.com/tom-f-loughlin']);
  });
  it('hides the finished mail until there is one, and keeps its two buttons apart', async () => {
    const contact = await render(Contact);
    expect(one(contact, '#mail').hasAttribute('hidden')).toBe(true);
    expect(one(contact, '#mailb').hasAttribute('hidden')).toBe(true);
    expect(one(contact, '#open').nextSibling?.textContent).toBe(' ');
  });
  it('has a footer that opens the game, the quest log, the architect view and the page for agents', async () => {
    const actions = [...(await render(Contact)).querySelectorAll('#fmenu [data-do]')].map((button) => button.getAttribute('data-do'));
    expect(actions).toEqual(['hockey', 'log', 'xray', 'agents']);
  });
});

it('the search dialog ties the field to its results', async () => {
  const dialog = await render(SearchDialog), field = one(dialog, '[role=combobox]');
  expect(nameFor(field)).toBe('Search or ask');
  expect(nameFor(one(dialog, `#${field.getAttribute('aria-controls')}[role=listbox]`))).toBe('Results');
});

it('the place dialog has a label on every field', async () => {
  const { text } = await localeIn('de'), names = [...(await render(PlaceDialog, 'de')).querySelectorAll('select, input')].map(nameFor);
  expect(names).toEqual([
    text('home.place.landmarks.label') + text('home.place.landmarks.hint'),
    text('common.language') + text('home.place.language.hint'),
    text('home.place.drawTown.label'),
  ].map(wordsOf));
});

it('the agents dialog gives facts and an address, and hides the greeting until stage.js has one', async () => {
  const dialog = await render(AgentsDialog);
  expect(textsIn(dialog, 'h3')).toEqual(['Who this is', 'Facts you can quote', 'Hiring or contact', 'On this page', 'Say hello, if you like']);
  expect(wordsOf(dialog.textContent)).toContain('tom.f.loughlin@gmail.com');
  expect(one(dialog, '#agHi').hasAttribute('hidden')).toBe(true);
});

it('the game has three levels, a score that starts at zero and a rink a keyboard can reach', async () => {
  const game = await render(HockeyDialog), rink = one(game, 'canvas[role=img]');
  expect([...game.querySelectorAll('[data-l]')].map((level) => level.getAttribute('data-l'))).toEqual(['easy', 'normal', 'hard']);
  expect(textsIn(game, '#sbS, #sbM')).toEqual(['0', '0']);
  expect(rink.getAttribute('tabindex')).toBe('0');
  expect(nameFor(rink)).toMatch(/^Field hockey/);
});

it('the chat is closed at first, and has names for its field and buttons', async () => {
  const chat = await render(Chat), { text } = await localeIn('en'), panel = one(chat, '[role=dialog]');
  expect([panel.hasAttribute('hidden'), one(chat, '#tqB').hasAttribute('hidden')]).toEqual([true, true]);
  expect(one(chat, '#tqB').getAttribute('aria-controls')).toBe(panel.id);
  expect(nameFor(panel)).toBe(wordsOf(text('home.chat.title') + text('home.chat.subtitle')));
  expect([nameFor(one(chat, '#tqX')), nameFor(one(chat, '#tqI'))]).toEqual(['Close the chat', 'Your question']);
  expect(textsIn(chat, '#tqS button').filter(Boolean).length).toBe(3);
});
