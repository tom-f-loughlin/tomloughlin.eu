import type { Routes } from '@angular/router';
import { isTranslated, loadLocale } from '@core/i18n/locale';
import { resolvePage } from '@core/page/page';
import { articlePage } from './features/article/article';
import { caseStudyPage } from './features/case-study/case-study';
import { hockeyPage, homePage } from './features/home/home';
import { notFoundPage } from './features/not-found/not-found';

const home = () => import('./features/home/home-page').then((m) => m.HomePage);
const caseStudy = () => import('./features/case-study/case-study-page').then((m) => m.CaseStudyPage);
const article = () => import('./features/article/article-page').then((m) => m.ArticlePage);
const notFound = () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage);

/** The pages that exist in every language. */
const PAGES: Routes = [
  { path: '', pathMatch: 'full', loadComponent: home, resolve: resolvePage(homePage) },
  { path: 'case-studies/:slug', loadComponent: caseStudy, resolve: resolvePage(caseStudyPage) },
  { path: 'writing/:slug', loadComponent: article, resolve: resolvePage(articlePage) },
];

/** The whole site: translations under /de, /cs and so on, English at the root. */
export const routes: Routes = [
  { path: ':lang', canMatch: [isTranslated], resolve: { locale: loadLocale }, children: PAGES },
  {
    path: '',
    resolve: { locale: loadLocale },
    children: [
      ...PAGES,
      { path: 'hockey', loadComponent: home, resolve: resolvePage(hockeyPage) },
      { path: '404', loadComponent: notFound, resolve: resolvePage(notFoundPage) },
      { path: '**', redirectTo: '404' },
    ],
  },
];
