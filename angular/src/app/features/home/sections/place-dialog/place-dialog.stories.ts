import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { PlaceDialog } from './place-dialog';

export default { component: PlaceDialog, decorators: homeFrame } satisfies Meta<PlaceDialog>;

export const Open: StoryObj = { parameters: madeByScript('the places and languages to choose from') };
