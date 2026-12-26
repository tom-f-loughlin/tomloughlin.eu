import type { Meta } from '@storybook/angular-vite';
import { withLocale } from '../../../../.storybook/page';
import { RichText } from './rich-text';

export default { component: RichText } satisfies Meta<RichText>;

/** A sentence of the article with a piece of code in its gap. */
export const WithCode = withLocale(({ parts }) => ({ parts: parts({ text: 'article.closedWorlds.intro.registry', slots: { resolve: { code: 'resolve' } } }) }));

/** A sentence of the article with bold words. */
export const WithBoldWords = withLocale(({ parts }) => ({ parts: parts({ text: 'article.closedWorlds.intro.thesis', slots: {} }) }));
