import type { Meta, StoryObj } from '@storybook/angular-vite';
import { LanguageBar } from './language-bar';

export default { component: LanguageBar, args: { path: '/' } } satisfies Meta<LanguageBar>;

/** Without the styles of the page around it: they are in ReadingLayout. */
export const Default: StoryObj = {};
