// Soft limits, set under "ratelimits" in wrangler.jsonc. Cloudflare counts each machine on its own first, so someone who opens
// new connections gets more than the number says. For an exact count, see chat-counter.js.

/** A text as a hash, to compare or name something without keeping it. */
export const hashOf = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');

/** Who is asking: an IPv4 address, or the first half of an IPv6 one. One home or server owns that whole half, so changing the rest does not help. */
export const visitorOf = request => {
  const ip = request.headers.get('cf-connecting-ip') || 'someone';
  if (!ip.includes(':')) return ip;
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1); // ::ffff:1.2.3.4 is an IPv4 address
  const [start, end = ''] = ip.split('::').map(half => half.split(':').filter(Boolean)), gap = Array(Math.max(0, 8 - start.length - end.length)).fill('0');
  return [...start, ...gap, ...end].slice(0, 4).map(part => parseInt(part, 16).toString(16)).join(':') + '::/64';
};

/** True while `who` is within the limit, soft or exact. No limit set up, or one that fails, counts as used up: what it protects costs money. */
export const within = async (limit, who) => {
  try { return (await limit.limit({ key: who })).success; } catch (e) { console.error('limit:', String(e?.message || e).slice(0, 120)); return false; }
};
