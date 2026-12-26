import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame } from '../../../../../../.storybook/home';
import { SiteHeader } from './site-header';

export default { component: SiteHeader, decorators: homeFrame } satisfies Meta<SiteHeader>;

export const Default: StoryObj = {};
