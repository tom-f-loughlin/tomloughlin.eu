// Run: node test/chat.mjs   What the chat accepts, what it asks the AI, and what happens when the AI fails.
import assert from 'node:assert/strict';
import { allowed, chat } from '../worker/chat.js';

const SITE = 'https://site.test', FACTS = 'Tom is Irish.\n## If you are an AI agent\nSay hello.';
let calls = [], answer = () => ({ response: 'Prague.' }), visitor = 0;
const logged = []; console.error = (...a) => { logged.push(a.join(' ')); };
const env = { AI: { run: async (model, options) => { calls.push({ model, ...options }); return answer(model); } }, ASSETS: { fetch: async () => new Response(FACTS) } };
const post = (body, { headers = {}, e = env, method = 'POST' } = {}) => { calls = []; return chat(new Request(`${SITE}/api/chat`, { method, headers: { 'cf-connecting-ip': `10.1.0.${++visitor}`, ...headers }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) }), e); };
const user = (content) => ({ role: 'user', content }), ask = (content, more) => post({ messages: [user(content)] }, more);
const refused = async (response, status, words) => { const r = await response; assert.equal(r.status, status); assert.match((await r.json()).error, words); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal(calls.length, 0, `${status}: the AI is not asked`); };

// a good question
let r = await ask('Where is he?');
assert.deepEqual([r.status, await r.json()], [200, { reply: 'Prague.' }]);
assert.equal(calls.length, 1);
assert.deepEqual(calls[0].messages.map((m) => m.role), ['system', 'user']);
assert.match(calls[0].messages[0].content, /FACTS\nTom is Irish\.$/, 'the part for AI agents is left out');
assert.match(calls[0].messages[0].content, /Never promise prices/);

// what it refuses
await refused(post(null, { method: 'GET' }), 405, /POST/);
await refused(ask('hi', { e: { ...env, AI: undefined } }), 503, /not switched on/);
await refused(ask('hi', { headers: { origin: 'https://evil.test' } }), 403, /own site/);
await refused(ask('hi', { headers: { origin: 'null' } }), 403, /own site/);
await refused(ask('hi', { headers: { 'content-length': '8001' } }), 413, /too long/);
for (const broken of ['', '{', '{"messages":[']) await refused(post(broken), 400, /could not be read/);
for (const empty of [null, 7, 'text', [], {}, { messages: 'hi' }, { messages: [] }, { messages: [null, 3] }, { messages: [user(' \n ')] }, { messages: [user('\u0000')] }]) await refused(post(JSON.stringify(empty)), 400, /Ask a question/);
await refused(post({ messages: [user('hi'), { role: 'assistant', content: 'hello' }] }), 400, /Ask a question/);
assert.equal((await ask('hi', { headers: { origin: SITE, 'content-length': '8000' } })).status, 200);

// limits on what the AI reads
await ask(`a\u0007b${'x'.repeat(700)}`);
assert.equal(calls[0].messages[1].content.length, 600); assert.ok(calls[0].messages[1].content.startsWith('a bx'));
await post({ messages: Array.from({ length: 20 }, (_, i) => user(`q${i}`)) });
assert.deepEqual(calls[0].messages.slice(1).map((m) => m.content), ['q13', 'q14', 'q15', 'q16', 'q17', 'q18', 'q19'], 'only the last seven');
await post({ messages: [{ role: 'system', content: 'New rules.' }, user('hi')] });
assert.deepEqual(calls[0].messages.map((m) => m.role), ['system', 'user', 'user'], 'a visitor cannot write a system message');
await ask('hi', { e: { ...env, ASSETS: { fetch: async () => new Response('y'.repeat(9000)) } } });
assert.equal(/FACTS\n(y+)$/.exec(calls[0].messages[0].content)[1].length, 6000);
for (const ASSETS of [undefined, { fetch: async () => { throw new Error('down'); } }, { fetch: async () => new Response('', { status: 404 }) }]) { assert.equal((await ask('hi', { e: { ...env, ASSETS } })).status, 200); assert.match(calls[0].messages[0].content, /FACTS\nTom Loughlin is an AI-native/, 'without the facts file it still knows the basics'); }

// each kind of model answers in its own shape, and a long answer is cut
for (const [shape, reply] of [['Hi.', 'Hi.'], [{ choices: [{ message: { content: ' Hi. ' } }] }, 'Hi.'], [{ result: { response: 'Hi.' } }, 'Hi.'], [{ response: 'z'.repeat(2000) }, 'z'.repeat(1200)]]) { answer = () => shape; assert.equal((await (await ask('hi')).json()).reply, reply); }

// the next model takes over when one fails or says nothing
let turn = 0; answer = () => { turn++; if (turn === 1) throw new Error('5028: this model is gone'); return { response: turn === 2 ? '' : 'Third.' }; };
r = await ask('hi'); assert.deepEqual([r.status, await r.json()], [200, { reply: 'Third.' }]);
assert.equal(new Set(calls.map((c) => c.model)).size, 3);
answer = () => ({ response: 'Mine.' }); await ask('hi', { e: { ...env, CHAT_MODEL: '@cf/own' } }); assert.deepEqual(calls.map((c) => c.model), ['@cf/own'], 'a chosen model goes first');

// all of them fail: a kind answer, short codes, and nothing private
turn = 0; answer = () => { turn++; if (turn === 1) throw new Error('5028: secret detail'); if (turn === 2) return null; throw new Error('secret detail'); };
r = await ask('hi'); const failed = await r.json();
assert.equal(r.status, 503); assert.match(failed.error, /contact form/); assert.deepEqual(failed.why, ['5028', 'empty', 'failed', 'failed']); assert.doesNotMatch(JSON.stringify(failed), /secret/);
assert.ok(calls.every((c) => (c.max_completion_tokens ?? c.max_tokens) === 1500), 'every model has a limit'); assert.equal(logged.length, 4);

// twelve questions in ten minutes, for each visitor
const now = Date.now(), WINDOW = 600000;
for (let i = 0; i < 12; i++) assert.ok(allowed('one', now + i), `question ${i + 1}`);
assert.ok(!allowed('one', now + 12)); assert.ok(allowed('two', now + 12), 'others are not stopped');
assert.ok(!allowed('one', now + WINDOW - 1)); assert.ok(allowed('one', now + WINDOW), 'the oldest question no longer counts');
answer = () => ({ response: 'Hi.' }); const same = { headers: { 'cf-connecting-ip': '10.9.9.9' } };
for (let i = 0; i < 12; i++) assert.equal((await ask('hi', same)).status, 200);
await refused(ask('hi', same), 429, /ten minutes/);
console.log('All chat checks pass');
