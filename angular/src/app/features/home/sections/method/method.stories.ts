import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Method } from './method';

export default { component: Method, decorators: homeFrame } satisfies Meta<Method>;

export const Default: StoryObj = { parameters: madeByScript('the drawing of the loop and the result of each run') };
