import { ChatCounter } from '../worker/chat-counter.js';

// A stand-in for a Cloudflare rate limit: it counts each key, and `next` starts a new minute.
export const limiter = (most) => {
  let counts = new Map();
  return { limit: async ({ key }) => { const used = counts.get(key) ?? 0; if (used < most) counts.set(key, used + 1); return { success: used < most }; }, next: () => { counts = new Map(); }, keys: () => [...counts.keys()] };
};

/** The real chat counters, with a storage in memory. `at` holds what each one keeps; `ring` lets the alarms go off that are due. */
export const counters = () => {
  const at = new Map();
  const open = (id) => { if (!at.has(id)) { const kept = new Map(), one = { kept, alarm: 0 }; one.counter = new ChatCounter({ storage: { get: async (k) => kept.get(k), put: async (k, v) => { kept.set(k, v); }, setAlarm: async (t) => { one.alarm = t; }, deleteAll: async () => kept.clear() } }); at.set(id, one); } return at.get(id); };
  return { at, idFromName: (name) => name, get: (id) => ({ fetch: () => open(id).counter.fetch() }), ring: async () => { for (const one of at.values()) if (one.alarm && one.alarm <= Date.now()) { one.alarm = 0; await one.counter.alarm(); } } };
};
