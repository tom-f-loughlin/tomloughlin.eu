import type { Meta } from '@storybook/angular-vite';
import { ARTICLE } from '@content/article';
import { withLocale } from '../../../../.storybook/page';
import { type Reading, ReadingLayout } from './reading-layout';

export default { component: ReadingLayout } satisfies Meta<ReadingLayout>;

/** The frame alone. The article and the case studies fill its eyebrow, facts and story. */
export const Default = withLocale(({ link, content: { ui, article } }): { reading: Reading } => ({
  reading: {
    path: `/writing/${ARTICLE.slug}`, title: article.title, summary: article.summary, tags: article.tags,
    back: { href: link('/'), label: ui.backToWriting }, contact: { href: link('/'), label: ui.discussSystem },
  },
}));
