import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { SearchDialog } from './search-dialog';

export default { component: SearchDialog, decorators: homeFrame } satisfies Meta<SearchDialog>;

export const Open: StoryObj = { parameters: madeByScript('the search results') };
