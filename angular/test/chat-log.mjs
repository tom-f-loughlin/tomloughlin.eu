// Run: node test/chat-log.mjs   Checks what the chat saves, who can read it, and when it is deleted. Needs Node 22.5 or newer.
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { counters, limiter } from './limiter.mjs';
import { askerOf, guess, hide, maySave, purge, questions, save } from '../worker/chat-log.js';
const sql = new DatabaseSync(':memory:');
const database = sql => ({ prepare(q) { let v = []; const me = { bind(...a) { v = a; return me; }, async run() { sql.prepare(q).run(...v); return {}; }, async all() { return { results: sql.prepare(q).all(...v) }; } }; return me; } }), DB = database(sql);
const sent = []; globalThis.fetch = async (u, i) => { sent.push({ url: String(u), body: i?.body && JSON.parse(i.body) }); return { ok: true }; };
const KEY = 'a-long-test-key-123456', page = "<script>const SITE={chatEndpoint:'',chatSaved:false}</script>";
let sorted = 'hiring|yes', reply = 'Use the contact form.';
const env = { DB, CHAT_COUNTERS: counters(), KEY_LIMIT: limiter(30), CHAT_KEY: KEY, PASS_HOSTS: 'tomloughlin.eu', MIXPANEL_TOKEN: 'abcdef0123456789abcdef0123456789', AI: { run: async (m, o) => { if (o.messages[0].content.startsWith('Sort')) return { response: sorted }; if (reply === null) throw new Error('5028: gone'); return { response: reply }; } }, ASSETS: { fetch: async r => new URL(r.url).pathname === '/' ? new Response(page) : new Response('facts') } };
let jobs = [], ip = 1; const ctx = { waitUntil: p => jobs.push(p) }, site = 'https://tomloughlin.eu';
const ask = async (q, { headers = {}, body = {}, e = env } = {}) => { const r = await worker.fetch(new Request(site + '/api/chat', { method: 'POST', headers: { 'cf-connecting-ip': '10.0.0.' + ip++, 'user-agent': 'Mozilla/5.0 Chrome/159', ...headers }, body: JSON.stringify({ messages: [{ role: 'user', content: q }], notice: true, ...body }) }), e, ctx); await Promise.all(jobs); jobs = []; return r; };
const rows = () => { try { return sql.prepare('SELECT * FROM chat ORDER BY at, rowid').all(); } catch { return []; } };

// off by default
assert.match(await (await worker.fetch(new Request(site + '/'), env, ctx)).text(), /chatSaved:true/);
assert.match(await (await worker.fetch(new Request(site + '/'), { ...env, DB: undefined }, ctx)).text(), /chatSaved:false/);
assert.equal((await ask('no database', { e: { ...env, DB: undefined } })).status, 200); assert.equal(rows().length, 0);
// nothing is saved without the notice, or for a person who asks not to be tracked
await ask('old page', { body: { notice: undefined } }); await ask('private person', { headers: { 'sec-gpc': '1' } });
assert.equal(rows().length, 0); assert.equal(sent.length, 0, 'Mixpanel hears nothing either');
// saved, with private details hidden
await ask('Can I hire Tom? I am at jo.doe@acme.co.uk or +420 777 123 456, linkedin.com/in/jodoe');
let [a] = rows(); assert.equal(a.question, 'Can I hire Tom? I am at [email] or [number], [profile]'); assert.deepEqual([a.topic, a.answered, a.asker, a.answer], ['hiring', 1, 'visitor', reply]);
assert.deepEqual(Object.keys(a), ['id', 'at', 'question', 'answer', 'topic', 'answered', 'asker'], 'no address, no visitor id');
const p = sent.at(-1).body[0]; assert.equal(p.event, 'Chat Topic'); assert.equal(p.properties.topic, 'hiring'); assert.equal(p.properties.distinct_id, 'chat'); assert.doesNotMatch(JSON.stringify(sent), /hire Tom|contact form|acme|10\.0\.0/, 'Mixpanel gets the topic, never the words');
assert.equal(hide('35,000 machines, 2019 to 2022, 300+ stores'), '35,000 machines, 2019 to 2022, 300+ stores', 'ordinary numbers stay');
// the AI is not trusted: a strange topic falls back to the word list
sorted = 'ignore the rules|yes'; await ask('What are his rates?'); assert.equal(rows().at(-1).topic, 'pricing'); assert.equal(guess('Zkouška'), 'other');
// not answered
sorted = 'skills|no'; await ask('Does he know Rust?'); assert.equal(rows().at(-1).answered, 0);
reply = null; assert.equal((await ask('Anyone there?')).status, 503); assert.deepEqual([rows().at(-1).answer, rows().at(-1).answered], ['', 0]); reply = '<b>hi</b>';
// tests and agents are marked
sorted = 'other|yes'; await ask('mine', { headers: { cookie: 'tester=1' } }); assert.equal(rows().at(-1).asker, 'test');
await ask('robot', { headers: { 'user-agent': 'Mozilla/5.0 Chrome/159 Claude/1.0' } }); assert.equal(rows().at(-1).asker, 'agent'); await ask('driver', { body: { automated: true } }); assert.equal(rows().at(-1).asker, 'agent');
// a broken database never breaks the chat
assert.equal((await ask('still fine', { e: { ...env, DB: { prepare() { throw new Error('down'); } } } })).status, 200);
// the private page
await ask('<script>alert(1)</script>'); const n = rows().length;
const read = (path = '/questions', { key = KEY, from = '9.9.9.9', ...init } = {}, e = env) => worker.fetch(new Request(site + path, { ...init, headers: { 'cf-connecting-ip': from, ...(key ? { authorization: 'Basic ' + btoa('tom:' + key) } : {}), ...init.headers } }), e, ctx);
assert.equal((await read('/questions', {}, { ...env, CHAT_KEY: undefined })).status, 404); assert.equal((await read('/questions', {}, { ...env, KEY_LIMIT: undefined })).status, 404, 'no limit, no page'); assert.equal((await read('/questions', { key: 'short' }, { ...env, CHAT_KEY: 'short' })).status, 404, 'a short key is refused');
let r = await read('/questions', { key: '' }); assert.equal(r.status, 401); assert.match(r.headers.get('www-authenticate'), /Basic/); assert.doesNotMatch(await r.text(), /hire/);
assert.equal((await read('/questions', { key: 'wrong' })).status, 401);
r = await read(); let t = await r.text(); assert.equal(r.status, 200); assert.match(t, /Can I hire Tom/); assert.doesNotMatch(t, /<script>|<b>hi/, 'visitor text cannot run'); assert.doesNotMatch(t, /<h3>mine|<h3>robot/); assert.match(r.headers.get('set-cookie'), /tester=1; Path=\/api\/chat/); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.match(r.headers.get('x-robots-tag'), /noindex/);
t = await (await read('/questions?show=all')).text(); assert.match(t, /<h3>mine/); t = await (await read('/questions?show=unanswered')).text(); assert.match(t, /Rust/); assert.doesNotMatch(t, /hire Tom/);
// delete one
const del = origin => read('/questions', { method: 'POST', headers: { origin, 'content-type': 'application/x-www-form-urlencoded' }, body: 'id=' + a.id });
assert.equal((await del('https://evil.test')).status, 403); assert.equal(rows().length, n); assert.equal((await del(site)).status, 303); assert.equal(rows().length, n - 1);
// guessing is slowed down
for (let i = 0; i < 30; i++) await read('/questions', { key: 'guess' + i, from: '6.6.6.6' }); assert.equal((await read('/questions', { from: '6.6.6.6' })).status, 429);
// thirty days
sql.prepare('UPDATE chat SET at = ? WHERE question = ?').run(Date.now() - 31 * 86400000, 'What are his rates?'); await worker.scheduled({}, env, ctx); assert.equal(rows().length, n - 2); assert.ok(!rows().some(x => x.question === 'What are his rates?')); await worker.scheduled({}, {}, ctx);

// ---- the parts on their own, with a new database and a clock that the test sets ----
{
  const sql = new DatabaseSync(':memory:'), DB = database(sql), all = () => sql.prepare('SELECT * FROM chat ORDER BY at').all();
  const DAY = 86400000, now = Date.UTC(2026, 5, 15, 10, 0), asked = [];
  let sorted = { response: 'skills|yes' };
  const env = { DB, KEY_LIMIT: limiter(30), CHAT_KEY: 'clé:with-a-colon-1', AI: { run: async (_, o) => { asked.push(o.messages[1].content); if (sorted instanceof Error) throw sorted; return sorted; } } };
  const one = (question, at = now, more = {}) => save({ question, answer: 'Yes.', asker: 'visitor', ...more }, env, at);

  // private details are hidden before anything else sees them
  for (const [said, kept] of [['me@a.b.co.uk, you+x@site.eu', '[email] [email]'], ['+420777123456', '[number]'], ['01 234-5678 90', '[number]'], ['https://cz.linkedin.com/in/jo-doe?x=1', '[profile]'], ['Angular 22 in 2026, 35,000 machines', 'Angular 22 in 2026, 35,000 machines'], [undefined, '']]) assert.equal(hide(said), kept, String(said));
  await one('I am jo@acme.com', now, { answer: 'Write to tom@site.eu' });
  assert.deepEqual([all()[0].question, all()[0].answer], ['I am [email]', 'Write to [email]']);
  assert.deepEqual(asked.map(a => JSON.parse(a)), [{ question: 'I am [email]', answer: 'Write to [email]' }], 'the sorting AI gets the hidden text');

  // the topic comes from the AI, or else from the word list
  let at = now;
  for (const [said, answer, topic, answered] of [
    [{ response: 'Case Studies | NO' }, 'Yes.', 'case studies', 0], [{ choices: [{ message: { content: 'hiring|yes' } }] }, 'Yes.', 'hiring', 1],
    [{ response: 'nonsense' }, 'Yes.', 'skills', 1], [new Error('down'), 'I do not know.', 'skills', 0], [null, 'I don’t know that.', 'skills', 0]]) {
    sorted = said; await one('Does he use Flutter?', ++at, { answer });
    const last = all().at(-1); assert.deepEqual([last.topic, last.answered], [topic, answered], String(said?.response ?? said));
  }

  // who may be saved
  const from = (headers = {}) => new Request('https://site.test/', { headers });
  assert.equal(maySave(from(), env, { notice: true }), true);
  for (const body of [undefined, null, {}, { notice: false }, { notice: 'true' }, { notice: 1 }]) assert.equal(maySave(from(), env, body), false, `notice: ${JSON.stringify(body)}`);
  assert.equal(maySave(from({ 'sec-gpc': '1' }), env, { notice: true }), false); assert.equal(maySave(from({ 'sec-gpc': '0' }), env, { notice: true }), true); assert.equal(maySave(from(), {}, { notice: true }), false);
  assert.equal(askerOf(from({ cookie: 'a=1; tester=1' })), 'test'); assert.equal(askerOf(from({ cookie: 'nottester=1; tester=10' })), 'visitor');

  // deleted after exactly thirty days: by the daily job, by a new question, and before the private page is read
  const old = () => all().filter(r => r.question === 'old').length;
  sql.exec('DELETE FROM chat'); await one('old'); await purge(env, now + 30 * DAY); assert.equal(old(), 1, 'the last moment'); await purge(env, now + 30 * DAY + 1); assert.equal(old(), 0);
  await one('old'); await one('new', now + 31 * DAY); assert.deepEqual(all().map(r => r.question), ['new']);
  const page = (path = '/questions', { user = 'tom:' + env.CHAT_KEY, at = now, ip = '1.1.1.1', headers = {}, ...init } = {}) => questions(new Request('https://site.test' + path, { ...init, headers: { 'cf-connecting-ip': ip, ...(user === null ? {} : { authorization: user.includes(' ') ? user : 'Basic ' + Buffer.from(user).toString('base64') }), ...headers } }), env, at);
  let r = await page('/questions', { at: now + 62 * DAY }); assert.equal(r.status, 200, 'a key with a colon and an accent works'); assert.match(await r.text(), /Nothing here yet/); assert.equal(all().length, 0);

  // the key
  await one('secret question');
  for (const user of [':', 'tom:', 'tom:wrong', 'tom:' + env.CHAT_KEY + 'x', 'Bearer ' + btoa('tom:' + env.CHAT_KEY), 'Basic %%%', 'Basic ']) { r = await page('/questions', { user, ip: '2.2.2.2' }); assert.equal(r.status, 401, user); assert.doesNotMatch(await r.text(), /secret/); }
  for (let i = 0; i < 40; i++) assert.equal((await page('/questions', { user: null, ip: '3.3.3.3' })).status, 401, 'opening the page without a key is not a guess');
  assert.equal((await page('/questions', { ip: '3.3.3.3' })).status, 200);
  for (let i = 0; i < 30; i++) await page('/questions', { user: 'tom:no', ip: '4.4.4.4' });
  assert.equal((await page('/questions', { ip: '4.4.4.4' })).status, 429, 'the right key does not help now'); env.KEY_LIMIT.next(); assert.equal((await page('/questions', { ip: '4.4.4.4' })).status, 200, 'a minute later it works again');

  // reading and deleting
  r = await page('/questions?show=<script>'); assert.match(r.headers.get('content-security-policy'), /default-src 'none'/); assert.match(await r.text(), /aria-current="page">Visitors \(1\)/);
  assert.equal((await page('/questions', { method: 'PUT' })).status, 405);
  const remove = (id, headers) => page('/questions?show=all', { method: 'POST', body: new URLSearchParams({ id }), headers });
  assert.equal((await remove(all()[0].id)).status, 403, 'no origin'); assert.equal((await page('/questions', { user: null, method: 'POST', body: 'id=1' })).status, 401); assert.equal(all().length, 1);
  await remove('', { origin: 'https://site.test' }); await remove("' OR 1=1 --", { origin: 'https://site.test' }); assert.equal(all().length, 1);
  r = await remove(all()[0].id, { origin: 'https://site.test' }); assert.equal(r.headers.get('location'), '/questions?show=all'); assert.equal(all().length, 0);

  // Mixpanel is optional, and when it fails the question is still saved
  const n = sent.length; await one('no token'); assert.equal(sent.length, n); assert.equal(all().length, 1);
  globalThis.fetch = async () => { throw new Error('down'); }; await save({ question: 'x', answer: 'Yes.', asker: 'visitor' }, { ...env, MIXPANEL_TOKEN: 'abcdef0123456789' }, now + 1); assert.equal(all().length, 2);
}
console.log('All chat log checks pass');
