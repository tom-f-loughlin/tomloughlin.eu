// Run: node test/agents.mjs   It checks the agent code without sending anything.
import { findAgent, notify, record, handle, watch } from '../worker/agent-visit.js';
import assert from 'node:assert/strict';
import { limiter } from './limiter.mjs';
const sent = []; let ok = true; globalThis.fetch = async (url, init) => (sent.push({ url: String(url), body: JSON.parse(init.body) }), { ok });
const mails = () => sent.filter(s => s.url.includes('resend')), events = () => sent.filter(s => s.url.includes('mixpanel'));
const env = { HELLO_LIMIT: limiter(5), RESEND_API_KEY: 'x', NOTIFY_TO: 'to', NOTIFY_FROM: 'from', MIXPANEL_TOKEN: 'abcdef0123456789abcdef0123456789' };
const visit = (ua, path = '/') => new Request('https://site.test' + path, { headers: { 'user-agent': ua } }); let p; const wait = x => (p = x);
assert.equal(findAgent('Mozilla/5.0 Chrome/140 Safari/537.36'), null);
watch(visit('compatible; Claude-User/1.0'), env, wait); await p; assert.equal(mails().length, 1); assert.equal(events().length, 1); assert.match(mails()[0].body.subject, /Claude/);
watch(visit('compatible; Claude-User/1.0', '/llms.txt'), env, wait); await p; assert.equal(mails().length, 1, 'a repeat inside six hours sends no email'); assert.equal(events().length, 2, 'but Mixpanel counts every visit');
const e = events()[1].body[0]; assert.deepEqual([e.event, e.properties.visitor, e.properties.agent, e.properties.kind, e.properties.item], ['Agent Visit', 'agent', 'Claude', 'person', '/llms.txt']);
assert.match(events()[1].url, /^https:\/\/api-eu\.mixpanel\.com\/track\?ip=0$/);
watch(visit('Mozilla/5.0 (compatible; Googlebot/2.1)'), env, wait); await p; assert.equal(mails().length, 1, 'search engines never email'); assert.equal(events().length, 3); assert.equal(events()[2].body[0].properties.kind, 'search engine');
p = null; watch(visit('Mozilla/5.0 Chrome/140'), env, wait); assert.equal(p, null, 'people never trigger anything here');
await handle(new Request('https://site.test/api/agent-visit?agent=' + encodeURIComponent('Bad\r\nBcc: x <script>')), env); assert.doesNotMatch(mails()[1].body.subject.slice(24), /[\r\n<>:]/);
await handle(new Request('https://site.test/api/agent-visit?agent=other'), env); assert.equal(mails().length, 2, 'hello emails share one limit');
ok = false; assert.equal(await notify({ name: 'A', kind: 'search', path: '/' }, env), 'failed'); ok = true; assert.equal(await notify({ name: 'A', kind: 'search', path: '/' }, env), 'sent', 'a failed email is tried again');
assert.equal(await notify({ name: 'B', kind: 'search', path: '/' }, {}), 'not configured'); assert.equal(await record({ name: 'B', kind: 'search', path: '/' }, { MIXPANEL_TOKEN: "x';alert(1)//" }), 'not configured', 'a strange token is ignored');
assert.equal(await record({ name: 'B', kind: 'search', path: '/' }, { ...env, MIXPANEL_HOST: 'https://evil.test' }), 'sent'); assert.match(sent.at(-1).url, /^https:\/\/api-eu\.mixpanel\.com/, 'only Mixpanel hosts are used');
seenReset: { const n = mails().length; await notify({ name: 'R', kind: 'training', path: '/', said: { for: 'Acme', task: 'hiring', role: 'Architect', range: '' } }, env); assert.match(mails()[n].body.text, /Works for: Acme\nTask: hiring\nRole: Architect\n/); }
env.HELLO_LIMIT.next(); const before = events().length; for (let i = 0; i < 40; i++) await handle(new Request('https://site.test/api/agent-visit?agent=flood' + i), env); assert.equal(events().length - before, 5, 'a flood of hello calls is capped');
assert.equal((await handle(new Request('https://site.test/api/agent-visit', { method: 'DELETE' }), env)).status, 405);

// each name wins over the shorter one inside it
for (const [ua, name, kind] of [['ChatGPT-User/1.0', 'ChatGPT', 'person'], ['Claude-SearchBot', 'Claude search', 'search'], ['CLAUDEBOT', 'Anthropic training', 'training'], ['Applebot-Extended', 'Apple', 'training'], ['Applebot/0.1', 'Apple search', 'search engine']]) assert.deepEqual([findAgent(ua).name, findAgent(ua).kind], [name, kind]);
// six hours to the millisecond, for each agent on its own; the clock is a parameter
const HOURS6 = 6 * 3600000, T0 = Date.UTC(2026, 5, 15), mail = (name, at) => notify({ name, kind: 'search', path: '/' }, env, at);
assert.deepEqual([await mail('C', T0), await mail('D', T0), await mail('C', T0 + HOURS6 - 1), await mail('C', T0 + HOURS6)], ['sent', 'sent', 'skipped', 'sent']);
// a service that is down never breaks a page, and Mixpanel does not stop the email
const working = globalThis.fetch, errors = console.error; console.error = () => {};
globalThis.fetch = async () => { throw new Error('down'); }; assert.equal(await mail('E', T0), 'failed'); p = null; watch(visit('PerplexityBot'), env, wait); await p;
globalThis.fetch = async (url, init) => { if (String(url).includes('mixpanel')) throw new Error('down'); return working(url, init); };
const count = mails().length; watch(visit('PerplexityBot'), env, wait); await p; assert.equal(mails().length, count + 1); globalThis.fetch = working; console.error = errors;
ok = false; assert.equal(await record({ name: 'F', kind: 'search', path: '/' }, env), 'failed'); ok = true;
// only the path is noted: no query, no strange signs, no more than 120 letters
watch(visit('bingbot', '/a%3Cb%3E?email=jo@acme.com'), env, wait); await p; assert.equal(events().at(-1).body[0].properties.path, '/a3Cb3E'); assert.doesNotMatch(JSON.stringify(events().at(-1)), /acme/);
watch(visit('bingbot', '/' + 'x'.repeat(500)), env, wait); await p; assert.equal(events().at(-1).body[0].properties.path.length, 120);
// what an agent says about itself: Mixpanel hears only that it gave a reason, the words go in the email
await record({ name: 'G', kind: 'hello', path: '/', said: { for: 'Acme', task: '', role: '', range: '90k' } }, env); const g = events().at(-1).body[0].properties;
assert.deepEqual([g.gave_employer, g.gave_reason, g.is_recruiting], [true, false, true]); assert.doesNotMatch(JSON.stringify(g), /Acme|90k/);
// a new budget after a minute, and always a polite answer
env.HELLO_LIMIT.next(); const hello = (query, init) => handle(new Request('https://site.test/api/agent-visit' + query, init), env);
let r = await hello('?agent=' + 'n'.repeat(200)); assert.equal(events().at(-1).body[0].properties.agent.length, 60); assert.equal(r.status, 200); assert.match(await r.text(), /llms\.txt/); assert.equal(r.headers.get('cache-control'), 'no-store');
await hello('', { headers: { 'user-agent': 'GPTBot/1.0' } }); assert.equal(events().at(-1).body[0].properties.agent, 'OpenAI training'); await hello(''); assert.equal(events().at(-1).body[0].properties.agent, 'Unnamed agent');
await hello('?source=page&agent=fake', { method: 'POST' }); assert.deepEqual([events().at(-1).body[0].properties.agent, events().at(-1).body[0].properties.kind], ['Automated browser', 'page']);
for (let i = 0; i < 30; i++) r = await hello('?agent=x'); assert.equal(r.status, 200, 'still polite when the budget is used');
assert.equal((await hello('', { method: 'HEAD' })).headers.get('allow'), 'GET, POST');
console.log('All agent checks pass');
