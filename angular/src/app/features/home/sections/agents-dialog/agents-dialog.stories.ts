import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { AgentsDialog } from './agents-dialog';

export default { component: AgentsDialog, decorators: homeFrame } satisfies Meta<AgentsDialog>;

export const Open: StoryObj = { parameters: madeByScript('the address where an agent can say hello') };
