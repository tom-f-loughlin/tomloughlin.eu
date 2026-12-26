import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { wordsOf } from '../../testing/render';
import { LocaleStore } from '../i18n/locale';
import { type PageSeo, Seo } from '../seo/seo';
import { NO_PAGE, type PageOf, resolvePage } from './page';

@Component({ template: '{{ view() }}', changeDetection: ChangeDetectionStrategy.OnPush })
class Shown { readonly view = input(''); }
@Component({ template: 'Not here', changeDetection: ChangeDetectionStrategy.OnPush })
class Missing {}

const seo: PageSeo = { listed: false, title: 'A page', description: 'For a test.', language: 'de' };
/** Knows one address, and shows the language and the slug it was asked for. */
const pageOf: PageOf<string> = ({ language }, slug) => (slug === 'nothing' ? NO_PAGE : { found: true, seo, view: `${language}: ${slug || 'no slug'}` });

describe('a page', () => {
  const open = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', pathMatch: 'full', component: Shown, resolve: resolvePage(pageOf) }, { path: '404', component: Missing }, { path: ':slug', component: Shown, resolve: resolvePage(pageOf) }], withComponentInputBinding())],
    });
    await TestBed.inject(LocaleStore).load('de');
    const describePage = vi.spyOn(TestBed.inject(Seo), 'describe').mockReturnValue();
    const harness = await RouterTestingHarness.create(url);
    return { describePage, address: TestBed.inject(Router).url, text: wordsOf(harness.routeNativeElement?.textContent ?? '') };
  };

  it('gets the language and the slug, and gives its view to the component', async () => { expect((await open('/one')).text).toBe('de: one'); });
  it('may have no slug', async () => { expect((await open('/')).text).toBe('de: no slug'); });
  it('describes itself to search engines once', async () => { expect((await open('/one')).describePage.mock.calls).toEqual([[seo]]); });
  it('sends an address nobody made to the 404 page, and does not describe it', async () => {
    const { address, text, describePage } = await open('/nothing');
    expect(address).toBe('/404');
    expect(text).toBe('Not here');
    expect(describePage).not.toHaveBeenCalled();
  });
});
