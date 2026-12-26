import type { StoryObj } from '@storybook/angular-vite';
import type { Locale, LocaleStore } from '@core/i18n/locale';
import type { PageOf } from '@core/page/page';

/** A story whose inputs come from the real content, in the language chosen in the toolbar. */
export const withLocale = (inputs: (locale: Locale) => Record<string, unknown>): StoryObj => ({
  render: (_args, { loaded }) => ({ props: inputs((loaded['store'] as LocaleStore).current()) }),
});

/** A page of the site at one address, with the view that the route would give it. */
export const pageStory = <View>(pageOf: PageOf<View>, slug: string): StoryObj =>
  withLocale((locale) => {
    const page = pageOf(locale, slug);
    if (!page.found) throw new Error(`No page for ${slug}.`);
    return { view: page.view };
  });
