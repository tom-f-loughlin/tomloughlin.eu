// Run: node test/limit.mjs   Who counts as one visitor, what happens without a limit, and that wrangler.jsonc sets up each limit.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { visitorOf, within } from '../worker/limit.js';
import { limiter } from './limiter.mjs';

const from = (ip) => visitorOf(new Request('https://site.test/', { headers: ip ? { 'cf-connecting-ip': ip } : {} }));
assert.equal(from('203.0.113.7'), '203.0.113.7'); assert.equal(from('::ffff:203.0.113.7'), '203.0.113.7'); assert.equal(from(''), 'someone');
for (const ip of ['2001:db8:1:2::1', '2001:db8:1:2:ffff:ffff:ffff:ffff', '2001:0DB8:0001:0002::', '2001:db8:1:2:3:4:5:6']) assert.equal(from(ip), '2001:db8:1:2::/64', ip);
assert.equal(from('2001:db8::1'), '2001:db8:0:0::/64'); assert.equal(from('::1'), '0:0:0:0::/64'); assert.notEqual(from('2001:db8:1:3::1'), from('2001:db8:1:2::1'));

const two = limiter(2);
assert.deepEqual([await within(two, 'a'), await within(two, 'a'), await within(two, 'a'), await within(two, 'b')], [true, true, false, true]);
const errors = console.error; console.error = () => {};
assert.equal(await within(undefined, 'a'), false, 'no limit set up'); assert.equal(await within({ limit: async () => { throw new Error('down'); } }, 'a'), false); console.error = errors;

// the preview and the live site need every limit, each with its own count
const read = (file) => JSON.parse(fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '')), settings = read('wrangler.jsonc');
const limits = [settings, settings.env.live].map(({ ratelimits }) => ratelimits);
for (const each of limits) { assert.deepEqual(each.map((l) => l.name), ['HELLO_LIMIT', 'KEY_LIMIT']); for (const { simple } of each) assert.ok([10, 60].includes(simple.period) && simple.limit > 0); }
const counter = { name: 'CHAT_COUNTERS', class_name: 'ChatCounter' }, own = read('wrangler.counter.jsonc'), creates = (config) => config.migrations.flatMap((m) => m.new_sqlite_classes);
assert.deepEqual([settings.durable_objects.bindings, creates(settings)], [[counter], ['ChatCounter']]);
// live, the counter is another Worker: Cloudflare cannot roll back a Worker that created one
assert.deepEqual([settings.env.live.durable_objects.bindings, settings.env.live.migrations], [[{ ...counter, script_name: own.name }], []]);
assert.deepEqual([own.durable_objects.bindings, creates(own), own.workers_dev, own.routes], [[counter], ['ChatCounter'], false, undefined]);
assert.equal(settings.keep_vars, true);
assert.equal(settings.env.live.workers_dev, false, 'the live site has one address: tomloughlin.eu');
for (const { observability } of [settings, settings.env.live]) assert.deepEqual([observability.redact_query_string, observability.logs.invocation_logs], [true, false], 'addresses of visitors stay out of the logs');
const ids = limits.flat().map((l) => l.namespace_id); assert.equal(new Set(ids).size, ids.length);
console.log('All limit checks pass');
