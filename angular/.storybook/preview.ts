import { LOCALE_ID } from '@angular/core';
import { moduleMetadata, type Preview } from '@storybook/angular-vite';
import { DEFAULT_LANGUAGE, isLanguage, type Language, LANGUAGES, nameOf } from '@content/languages';
import { LocaleStore } from '@core/i18n/locale';
import '../src/styles.css';

let scripted: string | undefined;

/** The whole home page starts public/stage.js, which never stops. The next story, or the next language, then needs a fresh frame. */
const freshFrame = async (id: string, language: Language): Promise<void> => {
  const shown = `id=${id}&viewMode=story&globals=language:${language}`;
  if (!document.querySelector('script[src="/stage.js"]')) scripted = shown;
  else if (shown !== scripted) {
    location.replace(`${location.pathname}?${shown}`);
    await new Promise(() => {}); // wait here until the browser leaves
  }
};

const preview: Preview = {
  tags: ['autodocs'],
  // each story on a docs page has its own frame, so the styles and the open dialog of one cannot reach another
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '560px' } } },
  initialGlobals: { language: DEFAULT_LANGUAGE },
  globalTypes: {
    language: { description: 'The language of the page', toolbar: { icon: 'globe', dynamicTitle: true, items: LANGUAGES.map((value) => ({ value, title: nameOf(value) })) } },
  },
  // A page asks for its words as soon as it is made, so they are loaded first. On the site the router does this.
  loaders: [
    async ({ id, globals }) => {
      const language = isLanguage(globals['language']) ? globals['language'] : DEFAULT_LANGUAGE, store = new LocaleStore();
      await freshFrame(id, language);
      await store.load(language);
      document.documentElement.lang = language;
      return { store };
    },
  ],
  decorators: [
    // LOCALE_ID is plain text that Storybook can compare: when it changes, the story is made again in the new language
    (story, context) => moduleMetadata({ providers: [{ provide: LocaleStore, useValue: context.loaded['store'] }, { provide: LOCALE_ID, useValue: context.loaded['store'].current().language }] })(story, context),
  ],
};
export default preview;
