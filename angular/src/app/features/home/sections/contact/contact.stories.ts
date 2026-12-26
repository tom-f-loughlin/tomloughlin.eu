import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Contact } from './contact';

export default { component: Contact, decorators: homeFrame } satisfies Meta<Contact>;

export const Default: StoryObj = { parameters: madeByScript('the drawing at the bottom, and the email when you send the form') };
