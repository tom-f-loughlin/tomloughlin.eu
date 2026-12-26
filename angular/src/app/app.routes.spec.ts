import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { textIn } from './testing/render';

/** Opens an address in the whole app, with its real routes. */
const open = async (address: string) => {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const app = TestBed.createComponent(App), router = TestBed.inject(Router);
  await router.navigateByUrl(address);
  await app.whenStable();
  const root: HTMLElement = app.nativeElement;
  return { address: router.url, language: TestBed.inject(DOCUMENT).documentElement.lang, page: root.querySelector('router-outlet + *')?.localName, title: textIn(root, 'h1') };
};

const HOME = 'app-home-page', STUDY = 'app-case-study-page', ARTICLE = 'app-article-page';

it.each([
  ['/', HOME, 'en', 'Tom Loughlin'],
  ['/hockey', HOME, 'en', 'Tom Loughlin'],
  ['/case-studies/offline-retail-sync', STUDY, 'en', 'A reported 300+ store rollout for offline-first retail tools'],
  ['/writing/ai-needs-closed-worlds', ARTICLE, 'en', 'AI Needs Closed Worlds'],
  ['/de', HOME, 'de', 'Tom Loughlin'],
])('%s opens %s in %s', async (address, page, language, title) => { expect(await open(address)).toEqual({ address, page, language, title }); });

it.each([['/de/case-studies/offline-retail-sync', STUDY], ['/de/writing/ai-needs-closed-worlds', ARTICLE]])('%s opens %s in German', async (address, page) => {
  const german = await open(address);
  expect(german).toMatchObject({ address, page, language: 'de' });
});

it.each([
  '/404', '/nothing', '/case-studies', '/case-studies/nothing', '/writing/nothing', '/de/nothing', '/de/writing/nothing',
  // English has no prefix, the game is in English only, and nobody speaks xx
  '/en', '/en/writing/ai-needs-closed-worlds', '/de/hockey', '/xx',
])('%s has no page', async (address) => {
  expect(await open(address)).toEqual({ address: '/404', page: 'app-not-found-page', language: 'en', title: 'This page isn’t here.' });
});
