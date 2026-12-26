import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Writing } from './writing';

export default { component: Writing, decorators: homeFrame } satisfies Meta<Writing>;

export const Default: StoryObj = { parameters: madeByScript('the buttons and rows of the registry demo') };
