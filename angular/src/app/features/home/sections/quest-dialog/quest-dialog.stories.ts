import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { QuestDialog } from './quest-dialog';

export default { component: QuestDialog, decorators: homeFrame } satisfies Meta<QuestDialog>;

export const Open: StoryObj = { parameters: madeByScript('the list of quests') };
