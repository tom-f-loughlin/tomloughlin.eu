import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Words } from './words';

export default { component: Words, decorators: homeFrame } satisfies Meta<Words>;

export const Default: StoryObj = { parameters: madeByScript('the recommendations') };
