import type { Meta } from '@storybook/angular-vite';
import { ARTICLE } from '@content/article';
import { withLocale } from '../../../../.storybook/page';
import { RichText } from './rich-text';

export default { component: RichText } satisfies Meta<RichText>;

/** The first paragraph of the article that has a value to fill in. */
export const Default = withLocale(({ content: { article } }) => {
  for (const block of ARTICLE.blocks) if (block.kind === 'paragraph' && block.slots) return { text: article.texts[block.text], slots: block.slots };
  throw new Error('No paragraph of the article has a value to fill in.');
});
