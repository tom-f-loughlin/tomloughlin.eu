// Run: node test/chat-log.mjs   Checks what the chat saves, who can read it, and when it is deleted. Needs Node 22.5 or newer.
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { hide, guess } from '../worker/chat-log.js';
const sql = new DatabaseSync(':memory:');
const DB = { prepare(q) { let v = []; const me = { bind(...a) { v = a; return me; }, async run() { sql.prepare(q).run(...v); return {}; }, async all() { return { results: sql.prepare(q).all(...v) }; } }; return me; } };
const sent = []; globalThis.fetch = async (u, i) => { sent.push({ url: String(u), body: i?.body && JSON.parse(i.body) }); return { ok: true }; };
const KEY = 'a-long-test-key-123456', page = "<script>const SITE={chatEndpoint:'',chatSaved:false}</script>";
let sorted = 'hiring|yes', reply = 'Use the contact form.';
const env = { DB, CHAT_KEY: KEY, PASS_HOSTS: 'tomloughlin.eu', MIXPANEL_TOKEN: 'abcdef0123456789abcdef0123456789', AI: { run: async (m, o) => { if (o.messages[0].content.startsWith('Sort')) return { response: sorted }; if (reply === null) throw new Error('5028: gone'); return { response: reply }; } }, ASSETS: { fetch: async r => new URL(r.url).pathname === '/' ? new Response(page) : new Response('facts') } };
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
assert.equal((await read('/questions', {}, { ...env, CHAT_KEY: undefined })).status, 404); assert.equal((await read('/questions', { key: 'short' }, { ...env, CHAT_KEY: 'short' })).status, 404, 'a short key is refused');
let r = await read('/questions', { key: '' }); assert.equal(r.status, 401); assert.match(r.headers.get('www-authenticate'), /Basic/); assert.doesNotMatch(await r.text(), /hire/);
assert.equal((await read('/questions', { key: 'wrong' })).status, 401);
r = await read(); let t = await r.text(); assert.equal(r.status, 200); assert.match(t, /Can I hire Tom/); assert.doesNotMatch(t, /<script>|<b>hi/, 'visitor text cannot run'); assert.doesNotMatch(t, /<h3>mine|<h3>robot/); assert.match(r.headers.get('set-cookie'), /tester=1; Path=\/api\/chat/); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.match(r.headers.get('x-robots-tag'), /noindex/);
t = await (await read('/questions?show=all')).text(); assert.match(t, /<h3>mine/); t = await (await read('/questions?show=unanswered')).text(); assert.match(t, /Rust/); assert.doesNotMatch(t, /hire Tom/);
// delete one
const del = origin => read('/questions', { method: 'POST', headers: { origin, 'content-type': 'application/x-www-form-urlencoded' }, body: 'id=' + a.id });
assert.equal((await del('https://evil.test')).status, 403); assert.equal(rows().length, n); assert.equal((await del(site)).status, 303); assert.equal(rows().length, n - 1);
// guessing is slowed down
for (let i = 0; i < 10; i++) await read('/questions', { key: 'guess' + i, from: '6.6.6.6' }); assert.equal((await read('/questions', { from: '6.6.6.6' })).status, 429);
// thirty days
sql.prepare('UPDATE chat SET at = ? WHERE question = ?').run(Date.now() - 31 * 86400000, 'What are his rates?'); await worker.scheduled({}, env, ctx); assert.equal(rows().length, n - 2); assert.ok(!rows().some(x => x.question === 'What are his rates?')); await worker.scheduled({}, {}, ctx);
console.log('All chat log checks pass');
