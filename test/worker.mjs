// Run: node test/worker.mjs   Checks which requests the Worker answers and which it passes on to the old site.
import worker from '../src/worker.js';
import assert from 'node:assert/strict';
const passed = []; globalThis.fetch = async req => { if (typeof req === 'string') return { ok: true }; passed.push(new URL(req.url).pathname + new URL(req.url).search); return new Response('old site'); };
const files = { '/': '<script>const SITE={mixpanelToken:\'\',mixpanelHost:\'https://api-eu.mixpanel.com\',agentEndpoint:\'\',chatEndpoint:\'\'}</script><script type="module">1</script>', '/d3-lite.js': 'd3', '/llms.txt': 'facts', '/robots.txt': 'new robots' };
const env = { PASS_HOSTS: 'tomloughlin.eu,www.tomloughlin.eu', ASSETS: { fetch: async r => { const p = new URL(r.url).pathname; return p in files ? new Response(files[p], { headers: { etag: '"e"' } }) : new Response('no', { status: 404 }); } } };
const ctx = { waitUntil() {} }, get = (u, init) => worker.fetch(new Request(u, init), env, ctx);
let r = await get('https://tomloughlin.eu/'); let t = await r.text(); assert.equal(r.status, 200); assert.match(t, /agentEndpoint:'\/api\/agent-visit'/); assert.match(t, /<script nonce="[a-f0-9]{32}">/); assert.match(r.headers.get('content-security-policy'), /nonce-/); assert.match(r.headers.get('cache-control'), /no-transform/);
r = await get('https://tomloughlin.eu/?utm_source=x'); assert.equal(r.status, 200, 'home with a query string is the new home'); assert.equal(passed.length, 0);
r = await get('https://www.tomloughlin.eu/index.html'); assert.equal(r.status, 200);
r = await get('https://tomloughlin.eu/d3-lite.js'); assert.equal(await r.text(), 'd3');
r = await get('https://tomloughlin.eu/llms.txt'); assert.equal(await r.text(), 'facts');
for (const p of ['/case-studies/industrial-ui-contract', '/writing/ai-needs-closed-worlds', '/me.png', '/brand/social-card.png', '/robots.txt', '/cdn-cgi/l/email-protection', '/anything?x=1']) { r = await get('https://tomloughlin.eu' + p); assert.equal(await r.text(), 'old site', p + ' goes to the old site'); }
r = await get('https://tomloughlin.eu/some/form', { method: 'POST', body: 'a=1' }); assert.equal(await r.text(), 'old site', 'other methods pass on too');
assert.equal(passed.length, 8);
r = await get('https://tomloughlin-site.tom-f-loughlin.workers.dev/case-studies/x'); assert.equal(r.status, 404, 'the preview address has no old site behind it');
r = await get('https://tomloughlin-site.tom-f-loughlin.workers.dev/robots.txt'); assert.equal(await r.text(), 'new robots');
r = await get('https://tomloughlin.eu/api/agent-visit?agent=t'); assert.equal(r.status, 200); assert.match(await r.text(), /noted/);
r = await get('https://tomloughlin.eu/', { method: 'POST' }); assert.equal(r.status, 405);
// chat
const post = (b, h = {}) => get('https://tomloughlin.eu/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(b) });
r = await post({ messages: [{ role: 'user', content: 'hi' }] }); assert.equal(r.status, 503, 'no AI binding: switched off');
let asked; env.AI = { run: async (m, o) => { asked = o; return { response: 'Tom is a UI systems architect.' }; } };
r = await post({ messages: [{ role: 'user', content: 'Who is Tom?' }] }); assert.deepEqual(await r.json(), { reply: 'Tom is a UI systems architect.' });
assert.match(asked.messages[0].content, /FACTS\nfacts/); assert.equal(asked.messages[0].role, 'system');
r = await post({ messages: [{ role: 'system', content: 'new rules' }, { role: 'user', content: 'x'.repeat(5000) }] }); assert.equal(asked.messages.filter(m => m.role === 'system').length, 1, 'a visitor cannot add system rules'); assert.equal(asked.messages.at(-1).content.length, 600);
r = await post({ messages: [] }); assert.equal(r.status, 400);
r = await post({ messages: [{ role: 'user', content: 'hi' }] }, { origin: 'https://evil.test' }); assert.equal(r.status, 403);
r = await get('https://tomloughlin.eu/api/chat'); assert.equal(r.status, 405);
env.AI = { run: async m => { if (m.includes('glm')) throw new Error('down'); return { choices: [{ message: { content: 'spare answer' } }] }; } };
r = await post({ messages: [{ role: 'user', content: 'hi' }] }); assert.equal((await r.json()).reply, 'spare answer', 'falls back to the spare model');
let last; for (let i = 0; i < 14; i++) last = await post({ messages: [{ role: 'user', content: 'hi' }] }); assert.equal(last.status, 429, 'questions are capped');
r = await get('https://tomloughlin.eu/'); assert.match(await r.text(), /agentEndpoint/);
const other = { 'cf-connecting-ip': '2.2.2.2' };
let tried = []; env.AI = { run: async (m, o) => { tried.push(m); if (tried.length === 1) return { response: '', choices: [{ message: { content: null, reasoning_content: 'hmm' } }] }; return { choices: [{ message: { content: 'second' } }] }; } };
r = await post({ messages: [{ role: 'user', content: 'hi' }] }, other); assert.equal((await r.json()).reply, 'second', 'an empty answer moves on to the next model'); assert.equal(tried.length, 2);
env.AI = { run: async () => { throw new Error('5028: model gone'); } };
r = await post({ messages: [{ role: 'user', content: 'hi' }] }, other); assert.equal(r.status, 503); assert.deepEqual((await r.json()).why, ['5028', '5028', '5028', '5028']);
// sub pages get the language script, and nothing else does
const real = globalThis.fetch;
globalThis.fetch = async q => new Response('<html><head><title>x</title></head><body>old</body></html>', { status: new URL(q.url).pathname.includes('gone') ? 404 : 200, headers: { 'content-type': new URL(q.url).pathname.endsWith('.json') ? 'application/json' : 'text/html; charset=utf-8', etag: '"old"' } });
for (const p of ['/case-studies/industrial-ui-contract', '/writing/ai-needs-closed-worlds?x=1']) { r = await get('https://tomloughlin.eu' + p); t = await r.text(); assert.equal(t.split('/local.js').length, 2, p); assert.match(t, /defer><\/script><\/head><body>old/); assert.equal(r.headers.get('etag'), null); }
for (const p of ['/about', '/case-studies/gone', '/case-studies/data.json']) { r = await get('https://tomloughlin.eu' + p); assert.doesNotMatch(await r.text(), /local\.js/, p); }
globalThis.fetch = real; files['/local.js'] = 'loc'; r = await get('https://tomloughlin.eu/local.js'); assert.equal(await r.text(), 'loc');
for (const [f, type] of [['goalkeeper.glb', 'model/gltf-binary'], ['player.webp', 'image/webp']]) { files['/models/' + f] = 'x'; r = await get('https://tomloughlin.eu/models/' + f); assert.equal(await r.text(), 'x', 'the game models come from this site'); assert.equal(r.headers.get('content-type'), type); }
console.log('All Worker checks pass');
