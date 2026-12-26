import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Chat } from './chat';

export default { component: Chat, decorators: homeFrame } satisfies Meta<Chat>;

export const Open: StoryObj = { parameters: madeByScript('the button that opens the chat, and the answers') };
