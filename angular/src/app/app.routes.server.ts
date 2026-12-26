import { RenderMode, type ServerRoute } from '@angular/ssr';
import { ARTICLE } from '@content/article';
import { CASE_STUDIES } from '@content/case-studies';
import { TRANSLATIONS } from '@content/languages';

type Params = Record<string, string>;
const page = (path: string, params?: readonly Params[]): ServerRoute =>
  params ? { path, renderMode: RenderMode.Prerender, getPrerenderParams: async () => [...params] } : { path, renderMode: RenderMode.Prerender };
/** The same pages in every language but English. */
const translated = (params: readonly Params[]): readonly Params[] => TRANSLATIONS.flatMap((lang) => params.map((p) => ({ lang, ...p })));

const studies = CASE_STUDIES.map(({ slug }) => ({ slug })), articles = [{ slug: ARTICLE.slug }];

/** Every address is built as finished HTML. Nothing is rendered on request. */
export const serverRoutes: ServerRoute[] = [
  page(''), page('hockey'), page('404'),
  page('case-studies/:slug', studies), page('writing/:slug', articles),
  page(':lang', translated([{}])), page(':lang/case-studies/:slug', translated(studies)), page(':lang/writing/:slug', translated(articles)),
  // never served: the Worker answers every other address with the 404 page
  { path: '**', renderMode: RenderMode.Client },
];
