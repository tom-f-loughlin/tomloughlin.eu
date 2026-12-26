import type { Meta } from '@storybook/angular-vite';
import { ARTICLE } from '@content/article';
import { withLocale } from '../../../../.storybook/page';
import { articlePage } from './article';
import { ArticlePage } from './article-page';

export default { component: ArticlePage } satisfies Meta<ArticlePage>;

export const Default = withLocale((locale) => ({ view: articlePage(locale, ARTICLE.slug)?.view }));
