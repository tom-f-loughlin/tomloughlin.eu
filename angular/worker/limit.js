// Limits that hold for every copy of the Worker. Cloudflare keeps the counts, set under "ratelimits" in wrangler.jsonc.
// They are kept per Cloudflare location and are not exact: they stop a flood, not the one question too many.

/** Who is asking: an IPv4 address, or the first half of an IPv6 one. One home or server owns that whole half, so changing the rest does not help. */
export const visitorOf = request => {
  const ip = request.headers.get('cf-connecting-ip') || 'someone';
  if (!ip.includes(':')) return ip;
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1); // ::ffff:1.2.3.4 is an IPv4 address
  const [start, end = ''] = ip.split('::').map(half => half.split(':').filter(Boolean)), gap = Array(Math.max(0, 8 - start.length - end.length)).fill('0');
  return [...start, ...gap, ...end].slice(0, 4).map(part => parseInt(part, 16).toString(16)).join(':') + '::/64';
};

/** True while `who` is within the limit. No limit set up, or one that fails, counts as used up: what it protects costs money. */
export const within = async (limit, who) => {
  try { return (await limit.limit({ key: who })).success; } catch (e) { console.error('limit:', String(e?.message || e).slice(0, 120)); return false; }
};
