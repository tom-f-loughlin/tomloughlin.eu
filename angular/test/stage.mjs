// Runs the built home pages with public/stage.js in a pretend browser (test/browser.mjs): what it looks up exists, what it fills is filled, and nothing throws.
// Not covered, because jsdom cannot do it: WebGL drawings, the 3D hockey game, sound, layout, and what any drawing looks like.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { OUT } from './built.mjs';
import { open } from './browser.mjs';

process.env.TZ = 'Europe/Prague';
const source = fs.readFileSync(new URL('../public/stage.js', import.meta.url), 'utf8');
const files = async (address) => { const file = OUT + address.split('?')[0]; return fs.existsSync(file) ? new Response(fs.readFileSync(file)) : new Response(null, { status: 404 }); };
const text = (e) => e.textContent.replace(/\s+/g, ' ').trim();
const clean = (p, where) => { assert.deepEqual(p.errors.map((e) => e.stack ?? e), [], `${where}: script errors`); assert.deepEqual([...p.missing], [], `${where}: stage.js looked for elements that are not there`); };
const type = (p, id, value, event = 'input') => { p.$(id).value = value; p.$(id).dispatchEvent(new p.window.Event(event, { bubbles: true })); };
const submit = (p, id) => p.$(id).dispatchEvent(new p.window.Event('submit', { bubbles: true, cancelable: true }));
const twenty = async (p) => { await p.show(p.$('d20c')); p.dice(() => 0.999); p.$('d20').click(); assert.equal(text(p.$('d20t')), 'Rolling'); await p.run(1700); };

// every element that stage.js names exists, in each way the page can start
const ids = new Set([/\$\('([\w-]+)'\)/g, /(?:open|openPlace|tab)\('([\w-]+)'/g, /(?:querySelector(?:All)?|closest|go)\('#([\w-]+)/g].flatMap((like) => [...source.matchAll(like)].map((m) => m[1])));
assert.ok(ids.size > 130 && ['fx', 'toast', 'xr'].every((id) => ids.has(id)), 'the list of ids is not complete');
for (const [path, options] of [['/', {}], ['/', { calm: true, width: 390 }], ['/de', { fetch: files }], ['/ja', { fetch: files }]]) {
  const p = await open(path, options), where = `${path} ${options.calm ? 'on a phone, without motion' : ''}`.trim();
  await p.run(3000);
  assert.deepEqual([...ids].filter((id) => !p.$(id)), [], `${where}: these ids are in stage.js, but not on the page`);
  await p.show(...p.$$('*'));
  await p.run(3000);
  clean(p, where);
  // press everything a visitor can press
  let pressed = 0;
  for (const b of p.$$('button, summary, [data-do]')) {
    if (!b.isConnected || b.closest('[hidden]') || b.matches('[data-l], #iceB')) continue; // the game needs WebGL
    b.click(); pressed++;
    await p.run(100);
    clean(p, `${where}: after “${text(b) || b.id}”`);
    p.$$('dialog[open]').forEach((d) => d.close());
  }
  assert.ok(pressed > 60, `${where}: only ${pressed} buttons`);
  await p.run(10000);
  clean(p, where);
  p.close();
}

// an element that is gone is noticed: this was a real bug
{
  const p = await open('/', { prepare: (d) => ['fx', 'toast', 'xr'].forEach((id) => d.getElementById(id).remove()) });
  await p.run(3000);
  await twenty(p);
  assert.ok(p.errors.length > 0, 'a missing element throws');
  assert.ok(p.missing.has('fx'), 'and its name is known');
  p.close();
}

// the lists that stage.js moves
{
  const p = await open('/');
  assert.equal(text(p.$('hi')), 'Hello, Czechia');
  assert.equal(text(p.$('clk')), 'Prague 12:00');
  await p.run(3000);
  const jobs = p.$$('#roles .job');
  assert.deepEqual(jobs.map((j) => text(j.querySelector('b'))), ['Workday', 'Hysch', 'Bühler Group', 'Casenet', 'Jumpshot', 'Kingfisher']);
  for (const j of jobs) assert.ok(j.querySelectorAll('.jb li').length && /^Skills used: \w/.test(text(j.querySelector('.tg'))), `${text(j)}: no details`);
  const roleLinks = p.$$('#sol [data-go^=r]');
  assert.equal(roleLinks.length, 3);
  for (const a of roleLinks) assert.ok(text(a).includes(text(p.$(a.getAttribute('data-go')).querySelector('b'))), `${text(a)}: opens another job`);
  const shown = () => p.$$('#roles .open').map((j) => text(j.querySelector('b')));
  assert.deepEqual(shown(), ['Workday']);
  p.$('r3').click();
  assert.deepEqual(shown(), ['Casenet'], 'one job is open at a time');
  assert.deepEqual(p.$$('#roles [aria-expanded=true]').map((b) => b.id), ['r3']);

  assert.equal(p.$$('#sk button').length, 9);
  const mobile = p.$$('#sk button').find((b) => text(b) === 'Mobile');
  mobile.click();
  assert.equal(text(p.$('skT')), 'Mobile: Hysch.');
  assert.deepEqual(shown(), ['Hysch'], 'a skill opens a job that used it');
  mobile.click();
  assert.match(text(p.$('skT')), /^Looking for a skill/);

  assert.equal(p.$$('#qRail button').length, 7);
  assert.match(text(p.$('qBy')), /^Jan Macek/);
  assert.match(text(p.$('qM')), /^“His exceptional drive .+\.”$/);
  p.$('qF').click();
  await p.run(1000);
  assert.match(text(p.$('qM')), /^“I had the pleasure .+ him\.”$/);
  assert.ok(p.document.querySelector('#qM strong'), 'the highlight is marked in the full text');

  // the page checks itself, breaks a rule and heals
  p.$('run').click();
  await p.run(4000);
  assert.equal(text(p.$('chkT')), '8 of 8 pass.', text(p.$('chkL')));
  p.$('brk').click();
  await p.run(8000);
  assert.match(text(p.$('chkT')), /^Healed in .+ 8 of 8 pass\.$/);

  // midnight on the ring
  type(p, 'hour', '0');
  assert.equal(text(p.$('clk')), 'Prague 00:00');
  assert.equal(text(p.$('qc')), '2 of 8', 'breaking a rule and midnight are two quests');
  clean(p, 'the lists');
  p.close();
}
{
  process.env.TZ = 'America/New_York';
  const p = await open('/');
  assert.equal(text(p.$('hi')), 'Hello, United States', 'the time zone names the country');
  assert.equal(text(p.$('clk')), 'Prague 12:00', 'the clock stays in Prague');
  p.close();
  process.env.TZ = 'Europe/Prague';
}

// a natural 20: gold dice, the quest and the notice, and no error
{
  const p = await open('/');
  await p.run(3000);
  await twenty(p);
  assert.equal(text(p.$('d20t')), 'Natural 20');
  assert.equal(p.$('fx').hidden, false, 'the gold dice fall');
  assert.equal(p.$('toast').hidden, false);
  assert.match(text(p.$('toast')), /^Found 1 of 8: Natural 20\./);
  await p.run(9000);
  assert.ok(p.$('fx').hidden && p.$('toast').hidden, 'both go away again');
  p.dice(() => 0); p.$('d20').click(); await p.run(1700);
  assert.equal(text(p.$('d20t')), 'Natural 1');
  clean(p, 'the die');
  p.close();
}
{
  const p = await open('/');
  await p.run(3000);
  await p.show(p.$('d20c'));
  p.dice(() => 0.5);
  for (let i = 0; i < 8; i++) { p.$('d20').click(); await p.run(1700); }
  assert.equal(text(p.$('d20t')), 'Natural 20', 'the eighth roll without a 20 is one');
  p.close();
}

// the contact form writes an email and sends nothing
{
  const p = await open('/');
  await p.run(3000);
  const mail = () => { const u = new URL(p.$('open').href), q = new URLSearchParams(u.search.replaceAll('+', '%2B')); return { to: u.pathname, subject: q.get('subject'), body: q.get('body').trimEnd() }; };
  type(p, 'fm', '  Old UI & new rules: 50% done?\nPlease help. '); type(p, 'fn', 'Jo Doe');
  submit(p, 'f');
  assert.deepEqual(mail(), { to: 'tom.f.loughlin@gmail.com', subject: 'Project enquiry from Jo Doe', body: 'Hi Tom,\n\nOld UI & new rules: 50% done?\nPlease help.\n\nJo Doe' });
  type(p, 'fc', 'Acme + Söhne'); p.$('ft').value = 'Exploring'; p.$('fb').value = '€5k–€15k';
  submit(p, 'f');
  assert.deepEqual(mail(), { to: 'tom.f.loughlin@gmail.com', subject: 'Project enquiry from Acme + Söhne', body: 'Hi Tom,\n\nOld UI & new rules: 50% done?\nPlease help.\n\nTiming: Exploring\nBudget: €5k–€15k\n\nJo Doe\nAcme + Söhne' });
  assert.ok(!p.$('mail').hidden && !p.$('mailb').hidden);
  p.$('copy').click();
  await p.run(0);
  assert.equal(p.copied.at(-1), `To: tom.f.loughlin@gmail.com\nSubject: ${mail().subject}\n\n${mail().body}`);
  assert.deepEqual(p.requests, [], 'nothing leaves the page');
  clean(p, 'the contact form');
  p.close();
}

// search
{
  const p = await open('/');
  await p.run(3000);
  p.window.dispatchEvent(new p.window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
  assert.ok(p.$('pal').open, 'Ctrl K opens it');
  const search = (words) => { type(p, 'pq', words); return p.$$('#pl li').map((l) => text(l.firstChild)); };
  assert.ok(search('').length > 5, 'suggestions before the first letter');
  assert.equal(search('is tom available?')[0], 'Is Tom available?');
  assert.equal(search('angular')[0], 'Angular');
  assert.deepEqual(search('BUHLER').slice(0, 2), search('bühler').slice(0, 2), 'capitals and accents do not matter');
  assert.equal(search('buhler')[0], 'Bühler Group');
  assert.deepEqual(search('retail'), ['Retail case, 300+ stores']);
  assert.match(search('zzzz')[0], /^Nothing matches/);
  search('casenet');
  p.$('pq').dispatchEvent(new p.window.KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
  assert.ok(!p.$('pal').open && p.document.querySelector('#r3[aria-expanded=true]'), 'Enter opens the job');
  p.$('find').click(); search('where is tom based?');
  p.document.querySelector('#pl li').click();
  await p.run(0);
  assert.equal(p.copied.at(-1), 'Prague, Czech Republic. He is Irish.', 'an answer is copied');
  clean(p, 'the search');
  p.close();
}

// visit counts: opened case studies and articles, and the language after the back button
{
  const p = await open('/de', { fetch: files }), said = (event) => p.window.siteEvents().filter((e) => e.event === event).map((e) => e.properties);
  await p.run(3000);
  p.trusted(p.document.querySelector('#case1 a'));
  p.trusted(p.document.querySelector('#writing a'));
  assert.deepEqual([said('Case Study Read')[0]?.destination, said('Article Opened')[0]?.destination, said('Article Opened')[0]?.language], ['tomloughlin.eu/de/case-studies/offline-retail-sync', 'tomloughlin.eu/de/writing/ai-needs-closed-worlds', 'de']);
  p.$('lg').value = 'fr'; p.window.dispatchEvent(new p.window.Event('pageshow'));
  assert.equal(p.$('lg').value, 'de');
  clean(p, 'visit counts');
  p.close();
}

// German: every text of stage.js that the language files have is translated, also later
{
  const german = JSON.parse(fs.readFileSync(`${OUT}/i18n/home-de.json`, 'utf8'));
  const p = await open('/de', { fetch: files });
  await p.run(3000);
  assert.equal(p.requests.length, 1); assert.match(p.requests[0].url, /^\/i18n\/home-de\.json\?v=[0-9a-f]{10}$/);
  assert.equal(p.document.documentElement.lang, 'de');
  assert.equal(text(p.document.querySelector('#roles time')), '2022–heute');
  p.$$('#sk button')[0].click();
  await p.run(50);
  assert.equal(text(p.$('skT')), 'Angular: Bühler Group, Casenet und Kingfisher');
  await p.show(p.$('d20c'));
  p.$('d20').click(); await p.run(1700); p.$('back').click(); await p.run(50);
  assert.notEqual(german.text['Roll me'], 'Roll me');
  assert.equal(text(p.$('d20t')), german.text['Roll me'], 'a text written later is translated too');
  const w = p.document.createTreeWalker(p.document.body, 4), english = [];
  // the same parts that stage.js leaves in English
  while (w.nextNode()) { const t = text(w.currentNode), to = german.text[t]; if (to && to !== t && !w.currentNode.parentElement.closest('script,style,code,pre,#copy0,#agents')) english.push(t); }
  assert.deepEqual(english, [], 'still English on the German page');
  clean(p, 'German');
  p.close();
  const offline = await open('/de');
  await offline.run(3000);
  assert.equal(text(offline.document.querySelector('#roles time')), '2022–heute', 'what is on the page stays German without the words, and works');
  clean(offline, 'German without its words');
  offline.close();
}

// nothing on the German page is English, whatever the visitor opens. Names stay as they are
{
  const messages = (language) => Object.values(JSON.parse(fs.readFileSync(new URL(`../src/app/content/${language}.json`, import.meta.url), 'utf8')));
  const english = new Set(messages('en').filter((t) => !/[{<]/.test(t))), translated = new Set(messages('de'));
  // words that a German text does not have
  const ENGLISH = /\b(the|and|you|your|of|with|this|that|is|are|to|from|saved|missed|shot|found|back|try|page|not|for|it|my|one)\b/i;
  const p = await open('/de', { settings: { chatEndpoint: '/api/chat' }, calm: true, fetch: async (address) => (address.startsWith('/api/chat') ? Response.json({ error: 'no' }, { status: 429 }) : files(address)) });
  await p.run(3000);
  const left = (where) => {
    const found = [], look = (raw, e) => {
      const t = raw.replace(/\s+/g, ' ').trim();
      if (!t || translated.has(t) || e.closest('script,style,code,pre,#copy0,#agents,#lg,#xr,#tqL .u')) return;
      if (english.has(t) || ENGLISH.test(t.replace(/Dublin Institute of Technology|Business and Computing/g, ''))) found.push(t);
    };
    const w = p.document.createTreeWalker(p.document.body, 4); while (w.nextNode()) look(w.currentNode.data, w.currentNode.parentElement);
    for (const name of ['aria-label', 'aria-valuetext', 'placeholder', 'alt', 'title']) for (const e of p.$$(`body [${name}]`)) look(e.getAttribute(name), e);
    assert.deepEqual(found, [], `still English on the German page: ${where}`);
  };
  left('at first');
  for (const id of ['rxB', 'dotsB', 'storesB']) p.$(id).click();
  await p.run(50); assert.equal(text(p.$('rxB')), 'Einen Store einführen'); left('case studies');
  p.$$('#rows button')[0].click(); await p.run(20); assert.equal(text(p.$('res')), 'LINE_4 ist weg. Schlagen Sie sie jetzt vor.');
  p.$$('#ask button')[0].click(); await p.run(20); assert.match(text(p.$('res')), /Keine Zeile, also läuft nichts\.$/); left('the registry');
  p.$('run').click(); await p.run(3000); assert.equal(text(p.$('chkT')), '8 von 8 bestanden.', text(p.$('chkL'))); left('the self-check');
  p.$('brk').click(); await p.run(8000); assert.match(text(p.$('chkT')), /^In .+ Sekunden repariert/); left('a broken rule');
  p.$('tqB').click(); await p.run(50); assert.match(text(p.$('tqL')), /^Hallo\. Fragen Sie mich/);
  p.$('tqI').value = 'Close'; submit(p, 'tqF'); await p.run(100);
  assert.match(text(p.$('tqL').lastChild), /^Das sind viele Fragen/); assert.equal(text(p.$$('#tqL .u')[0]), 'Close', 'the words of the visitor are never translated'); left('the chat');
  const search = async (words) => { p.$('find').click(); p.$('pq').value = words; p.$('pq').oninput({ target: p.$('pq') }); await p.run(20); left(`search for ${words}`); return text(p.$('pl')); };
  for (const [asked, answer] of [['verfügbar', 'Ist Tom verfügbar?'], ['Einzelhandel', 'Einzelhandel, 300+ Filialen'], ['available', 'Ist Tom verfügbar?'], ['zzzz', 'Keine Treffer']]) assert.ok((await search(asked)).includes(answer), `search for ${asked}: ${text(p.$('pl'))}`);
  for (const what of ['log', 'brief', 'xray', 'hockey']) { p.$$(`[data-do=${what}]`)[0].click(); await p.run(60); left(what); }
  assert.match(text(p.$('iceT')), /^Schuss 1 von 5/);
  p.$('d20').click(); await p.run(1700); left('the die');
  clean(p, 'German, everything opened');
  p.close();
}

// the chat
{
  let answer = async () => Response.json({ reply: 'He is in Prague.' });
  const p = await open('/', { settings: { chatEndpoint: '/api/chat', chatSaved: true }, calm: true, fetch: (...a) => answer(...a) });
  await p.run(3000);
  assert.match(text(p.$('tqN')), /saved for 30 days/, 'the notice');
  // on a phone it steps aside for what is under it: the place and language, the case study buttons and the contact form
  const cases = p.$('tabO').parentElement, aside = () => p.$('tqB').classList.contains('aside');
  await p.show(cases); assert.ok(aside()); await p.show(p.$('contact')); p.hide(cases); assert.ok(aside(), 'the form is still there'); p.hide(p.$('contact')); assert.ok(!aside());
  p.$('tqB').click();
  const ask = async (words) => { p.$('tqI').value = words; submit(p, 'tqF'); await p.run(100); return text(p.$('tqL').lastChild); };
  assert.equal(await ask('  Where is he? '), 'He is in Prague.');
  assert.deepEqual(p.requests.map((r) => [r.url, JSON.parse(r.init.body)]), [['/api/chat', { messages: [{ role: 'user', content: 'Where is he?' }], notice: true, automated: false }]]);
  answer = async () => Response.json({ reply: '<img src=x onerror=alert(1)>' });
  assert.equal(await ask('markup?'), '<img src=x onerror=alert(1)>');
  assert.equal(p.$$('#tqL img').length, 0, 'an answer is text, never HTML');
  answer = async () => Response.json({ error: 'Too many.' }, { status: 429 });
  assert.match(await ask('again?'), /^That is a lot of questions\. .+ ten minutes/, 'the page has its own words for the limit, so they can be translated');
  answer = async () => { throw new Error('offline'); };
  assert.match(await ask('hello?'), /^No connection/);
  const sent = p.requests.length;
  await ask('   ');
  assert.equal(p.requests.length, sent, 'an empty question is not sent');
  clean(p, 'the chat');
  p.close();
  const off = await open('/');
  await off.run(3000);
  assert.ok(off.$('tqB').hidden, 'no chat button without a chat');
  off.close();
}
console.log(`stage.js works on the built pages: ${ids.size} elements, 4 ways to start.`);
