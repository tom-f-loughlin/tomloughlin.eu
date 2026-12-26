// A stand-in for a Cloudflare rate limit: it counts each key, and `next` starts a new minute.
export const limiter = (most) => {
  let counts = new Map();
  return { limit: async ({ key }) => { const used = counts.get(key) ?? 0; if (used < most) counts.set(key, used + 1); return { success: used < most }; }, next: () => { counts = new Map(); }, keys: () => [...counts.keys()] };
};
