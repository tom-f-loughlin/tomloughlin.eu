import type { StoryObj } from '@storybook/angular-vite';
import type { Locale, LocaleStore } from '@core/i18n/locale';

/** A story whose inputs come from the real content, in the language chosen in the toolbar. */
export const withLocale = (inputs: (locale: Locale) => Record<string, unknown>): StoryObj => ({
  render: (_args, { loaded }) => ({ props: inputs((loaded['store'] as LocaleStore).current()) }),
});
