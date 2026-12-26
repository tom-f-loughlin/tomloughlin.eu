import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Career } from './career';

export default { component: Career, decorators: homeFrame } satisfies Meta<Career>;

export const Default: StoryObj = { parameters: madeByScript('the skills and the jobs') };
