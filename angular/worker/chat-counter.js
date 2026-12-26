// Counts the chat questions of one visitor. Cloudflare runs one counter (a Durable Object) for each visitor in the whole world, so the count is exact.
const MOST = 12, WINDOW = 600000; // twelve questions in ten minutes

export class ChatCounter {
  constructor(state) { this.storage = state.storage; }

  /** 204: go on. 429: wait. Only the times of the last questions are kept, and Cloudflare handles one question at a time. */
  async fetch() {
    const now = Date.now(), asked = (await this.storage.get('asked') ?? []).filter(t => now - t < WINDOW);
    if (asked.length >= MOST) return new Response(null, { status: 429 });
    await this.storage.put('asked', [...asked, now]);
    await this.storage.setAlarm(now + WINDOW);
    return new Response(null, { status: 204 });
  }

  /** Ten minutes after the last question nothing is left. */
  async alarm() { await this.storage.deleteAll(); }
}

/** Live, the counter is a Worker of its own (wrangler.counter.jsonc). Nobody can visit it. */
export default { fetch: () => new Response(null, { status: 404 }) };

/** The counters as one limit, for `within`. A counter gets a hash of the visitor, not the address. */
export const exact = counters => ({
  limit: async ({ key }) => {
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map(b => b.toString(16).padStart(2, '0')).join('');
    return { success: (await counters.get(counters.idFromName(hash)).fetch('https://counter/')).ok };
  },
});
