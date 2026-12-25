import type { Page } from '@core/page/page';
import { DEFAULT_LANGUAGE } from '@content/languages';

/** Without an address of its own, so search engines leave it out. */
export const notFoundPage = (): Page<null> => ({
  view: null,
  seo: { title: 'Page not found. Tom Loughlin', description: 'This address has no page.', language: DEFAULT_LANGUAGE },
});
