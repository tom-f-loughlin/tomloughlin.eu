import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { HockeyDialog } from './hockey-dialog';

export default { component: HockeyDialog, decorators: homeFrame } satisfies Meta<HockeyDialog>;

export const Open: StoryObj = { parameters: madeByScript('the game') };
