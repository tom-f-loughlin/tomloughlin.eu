import type { Routes } from '@angular/router';
import { RenderMode } from '@angular/ssr';
import { ARTICLE } from '@content/article';
import { CASE_STUDIES } from '@content/case-studies';
import { LANGUAGES, pathIn } from '@content/languages';
import type { SitePath } from '@content/site';
import { routes } from './app.routes';
import { serverRoutes } from './app.routes.server';

/** Every address that is built as finished HTML. */
const builtAddresses = async (): Promise<readonly string[]> => {
  const addresses = serverRoutes.map(async (route) => {
    if (route.renderMode !== RenderMode.Prerender) return [];
    const all = 'getPrerenderParams' in route ? await route.getPrerenderParams() : [{}];
    return all.map((params) => Object.entries(params).reduce((path, [name, value]) => path.replace(`:${name}`, value), `/${route.path}`));
  });
  return (await Promise.all(addresses)).flat();
};
/** The paths of all routes that show a page. */
const pathsOf = (some: Routes, before: readonly string[] = []): readonly string[] =>
  some.flatMap(({ path = '', loadComponent, children = [] }) => {
    const here = [...before, path].filter(Boolean);
    return [...(loadComponent ? [here.join('/')] : []), ...pathsOf(children, here)];
  });

describe('the pages built as finished HTML', () => {
  it('are every page in every language, the game and the 404 page, each once', async () => {
    const pages: readonly SitePath[] = ['/', ...CASE_STUDIES.map(({ slug }) => `/case-studies/${slug}` as const), `/writing/${ARTICLE.slug}`];
    const expected = [...LANGUAGES.flatMap((language) => pages.map((path) => pathIn(language, path))), '/hockey', '/404'];
    expect([...(await builtAddresses())].sort()).toEqual(expected.sort());
  });
  it('leave out no route of the app', () => {
    const built = serverRoutes.filter(({ renderMode }) => renderMode === RenderMode.Prerender).map(({ path }) => path);
    expect(built.sort()).toEqual([...pathsOf(routes)].sort());
  });
});
