// Notes every AI agent and crawler that asks for a page.
// Mixpanel gets every visit. Email gets one message per agent in six hours.
// Settings (all optional): MIXPANEL_TOKEN, MIXPANEL_HOST, RESEND_API_KEY, NOTIFY_TO, NOTIFY_FROM.

const AGENTS = [
  // [text in the User-Agent, name, kind, send an email?]
  // opened a page because a person asked
  ['ChatGPT-User', 'ChatGPT', 'person', true], ['Claude-User', 'Claude', 'person', true], ['Perplexity-User', 'Perplexity', 'person', true], ['MistralAI-User', 'Mistral', 'person', true], ['DuckAssistBot', 'DuckDuckGo assistant', 'person', true],
  // builds an AI search index
  ['OAI-SearchBot', 'OpenAI search', 'search', true], ['Claude-SearchBot', 'Claude search', 'search', true], ['PerplexityBot', 'Perplexity search', 'search', true],
  // collects training data
  ['GPTBot', 'OpenAI training', 'training', true], ['ClaudeBot', 'Anthropic training', 'training', true], ['CCBot', 'Common Crawl', 'training', true], ['Meta-ExternalAgent', 'Meta', 'training', true], ['Bytespider', 'ByteDance', 'training', true], ['Amazonbot', 'Amazon', 'training', true], ['Applebot-Extended', 'Apple', 'training', true],
  // classic search engines: counted, never emailed
  ['Googlebot', 'Google', 'search engine', false], ['bingbot', 'Bing', 'search engine', false], ['DuckDuckBot', 'DuckDuckGo', 'search engine', false], ['Applebot', 'Apple search', 'search engine', false], ['YandexBot', 'Yandex', 'search engine', false], ['SeznamBot', 'Seznam', 'search engine', false],
];
const WHY = { person: 'opened your site for a person who asked', search: 'indexed your site for AI search', training: 'crawled your site for training', hello: 'said hello', page: 'opened your site in an automated browser' };
const WAIT = 6 * 60 * 60 * 1000;
const seen = new Map();

export const findAgent = (ua = '') => {
  const hit = AGENTS.find(([token]) => ua.toLowerCase().includes(token.toLowerCase()));
  return hit ? { name: hit[1], kind: hit[2], mail: hit[3] } : null;
};
const clean = (text, max) => String(text || '').replace(/[^\p{L}\p{N} ._\-/]/gu, '').trim().slice(0, max);
export const mixpanelHost = env => /^https:\/\/api(-eu|-in)?\.mixpanel\.com$/.test(env.MIXPANEL_HOST || '') ? env.MIXPANEL_HOST : 'https://api-eu.mixpanel.com';
export const mixpanelToken = env => /^[a-z0-9]{16,64}$/i.test(env.MIXPANEL_TOKEN || '') ? env.MIXPANEL_TOKEN : '';

// Every visit, no limit: this is what the dashboard counts.
export async function record({ name, kind, path, said }, env, now = Date.now()) {
  const token = mixpanelToken(env);
  if (!token) return 'not configured';
  const r = await fetch(`${mixpanelHost(env)}/track?ip=0`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
    body: JSON.stringify([{ event: 'Agent Visit', properties: { token, distinct_id: `agent:${name}`, time: now, $insert_id: `${now}-${Math.random().toString(36).slice(2, 10)}`, visitor: 'agent', agent: name, kind, path, item_type: 'page', item: path, source: 'server', ...(said ? { gave_reason: !!said.task, gave_employer: !!said.for, is_recruiting: !!(said.role || said.range) } : {}) } }]),
  });
  return r.ok ? 'sent' : 'failed';
}

// Email, at most one per agent in six hours.
export async function notify({ name, kind, path, said }, env, now = Date.now()) {
  if (!(env.RESEND_API_KEY && env.NOTIFY_TO && env.NOTIFY_FROM)) return 'not configured';
  const key = `${kind}:${kind === 'hello' ? 'any' : name}`; // all "hello" visits share one limit, so nobody can flood the inbox
  if (now - (seen.get(key) ?? -Infinity) < WAIT) return 'skipped';
  seen.set(key, now);
  let ok = false;
  try {
    ok = (await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.NOTIFY_FROM, to: [env.NOTIFY_TO], subject: `AI agent on your site: ${name}`, text: `${name} ${WHY[kind]}.\n\nPage: ${path}\nTime: ${new Date(now).toISOString()}\n${said ? Object.entries({ 'Works for': said.for, Task: said.task, Role: said.role, Range: said.range }).filter(e => e[1]).map(e => `${e[0]}: ${e[1]}\n`).join('') : ''}\nAgents can fake their name, so treat this as a hint.` }),
    })).ok;
  } catch { ok = false; }
  if (!ok) { seen.delete(key); console.error('agent-visit: the email was not accepted'); }
  return ok ? 'sent' : 'failed';
}

const both = (visit, env) => Promise.allSettled([record(visit, env), visit.mail === false ? 'no email' : notify(visit, env)]);

// Call this for every page request. It never slows the page or breaks it.
export function watch(request, env, waitUntil = () => {}) {
  const agent = findAgent(request.headers.get('user-agent') || '');
  if (agent) waitUntil(both({ ...agent, path: clean(new URL(request.url).pathname, 120) || '/' }, env));
  return agent;
}

// Anyone can call the hello address, so it has a small budget: 20 notes in ten minutes, then it stays polite but quiet.
let budget = { from: 0, used: 0 };
const allowed = (now = Date.now()) => { if (now - budget.from > 600000) budget = { from: now, used: 0 }; return ++budget.used <= 20; };

// GET  /api/agent-visit?agent=name   -> an agent says hello
// POST /api/agent-visit?source=page  -> the page noticed an automated browser
export async function handle(request, env) {
  if (request.method !== 'GET' && request.method !== 'POST') return new Response('Not allowed\n', { status: 405, headers: { Allow: 'GET, POST' } });
  const url = new URL(request.url), known = findAgent(request.headers.get('user-agent') || '');
  const visit = url.searchParams.get('source') === 'page' ? { name: 'Automated browser', kind: 'page' } : { name: clean(url.searchParams.get('agent'), 60) || known?.name || 'Unnamed agent', kind: 'hello', said: Object.fromEntries(['for', 'task', 'role', 'range'].map(k => [k, clean(url.searchParams.get(k), 120)])) };
  if (allowed()) await both({ ...visit, path: '/api/agent-visit' }, env);
  return new Response('Thank you. Your visit was noted. Facts: /llms.txt\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
