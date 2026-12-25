import { inject } from '@angular/core';
import { RedirectCommand, type ResolveFn, Router } from '@angular/router';
import { type Locale, LocaleStore } from '../i18n/locale';
import { Seo } from '../seo/seo';
import type { PageSeo } from '../seo/seo';

/** What every page is: something for search engines, and something to show. */
export interface Page<View> { readonly seo: PageSeo; readonly view: View }

/** A page is a plain function of its locale and address. No page for this address: undefined. */
export type PageOf<View> = (locale: Locale, slug: string) => Page<View> | undefined;

/** Turns that function into route data. Every page goes through here, so none can forget its search data. */
export const resolvePage = <View>(pageOf: PageOf<View>): { view: ResolveFn<View> } => ({
  view: (route) => {
    const page = pageOf(inject(LocaleStore).current(), route.paramMap.get('slug') ?? '');
    if (!page) return new RedirectCommand(inject(Router).parseUrl('/404'));
    inject(Seo).describe(page.seo);
    return page.view;
  },
});
