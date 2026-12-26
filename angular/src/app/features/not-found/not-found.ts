import type { NoView, Page } from '@core/page/page';
import { DEFAULT_LANGUAGE } from '@content/languages';

/** Not listed, so search engines leave it out. */
export const notFoundPage = (): Page<NoView> => ({
  found: true,
  view: {},
  seo: { listed: false, title: 'Page not found. Tom Loughlin', description: 'This address has no page.', language: DEFAULT_LANGUAGE },
});
