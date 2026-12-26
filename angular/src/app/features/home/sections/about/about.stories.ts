import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { About } from './about';

export default { component: About, decorators: homeFrame } satisfies Meta<About>;

export const Default: StoryObj = { parameters: madeByScript('the drawn portrait, the die and the words under the picture') };
