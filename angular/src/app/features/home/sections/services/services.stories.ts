import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Services } from './services';

export default { component: Services, decorators: homeFrame } satisfies Meta<Services>;

export const Default: StoryObj = { parameters: madeByScript('the list of services, the answer for each one, and the diagram') };
