// Run: node test/agents.mjs   It checks the agent code without sending anything.
import { findAgent, notify, record, handle, watch } from '../worker/agent-visit.js';
import assert from 'node:assert/strict';
const sent = []; let ok = true; globalThis.fetch = async (url, init) => (sent.push({ url: String(url), body: JSON.parse(init.body) }), { ok });
const mails = () => sent.filter(s => s.url.includes('resend')), events = () => sent.filter(s => s.url.includes('mixpanel'));
const env = { RESEND_API_KEY: 'x', NOTIFY_TO: 'to', NOTIFY_FROM: 'from', MIXPANEL_TOKEN: 'abcdef0123456789abcdef0123456789' };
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
const before = events().length; for (let i = 0; i < 40; i++) await handle(new Request('https://site.test/api/agent-visit?agent=flood' + i), env); assert.ok(events().length - before <= 20, 'a flood of hello calls is capped');
assert.equal((await handle(new Request('https://site.test/api/agent-visit', { method: 'DELETE' }), env)).status, 405);
console.log('All agent checks pass');
