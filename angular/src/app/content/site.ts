export const SITE = { origin: 'https://tomloughlin.eu', name: 'Tom Loughlin' } as const;

/** An address inside the site, always written in English: '/writing/x'. */
export type SitePath = `/${string}`;
