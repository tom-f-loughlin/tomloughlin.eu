import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { BriefDialog } from './brief-dialog';

export default { component: BriefDialog, decorators: homeFrame } satisfies Meta<BriefDialog>;

export const Open: StoryObj = { parameters: madeByScript('the whole text') };
