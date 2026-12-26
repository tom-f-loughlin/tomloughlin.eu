import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame } from '../../../../../../.storybook/home';
import { Impact } from './impact';

export default { component: Impact, decorators: homeFrame } satisfies Meta<Impact>;

export const Default: StoryObj = {};
