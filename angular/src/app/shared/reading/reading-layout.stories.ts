import type { Meta } from '@storybook/angular-vite';
import { ARTICLE } from '@content/article';
import { withLocale } from '../../../../.storybook/page';
import { type Reading, ReadingLayout } from './reading-layout';

export default { component: ReadingLayout } satisfies Meta<ReadingLayout>;

/** The frame alone. The article and the case studies fill its eyebrow, facts and story. */
export const Default = withLocale(({ link, text }): { reading: Reading } => ({
  reading: {
    path: `/writing/${ARTICLE.slug}`, title: text('article.closedWorlds.title'), summary: text('article.closedWorlds.summary'), tags: ARTICLE.tags.map((tag) => text(tag)),
    back: { href: link('/'), label: text('article.page.back') }, contact: { href: link('/'), label: text('article.page.contact') },
  },
}));
