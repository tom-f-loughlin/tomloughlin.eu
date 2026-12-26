import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Work } from './work';

export default { component: Work, decorators: homeFrame } satisfies Meta<Work>;

export const Default: StoryObj = { parameters: madeByScript('the 3D models and the steps you scroll through') };
