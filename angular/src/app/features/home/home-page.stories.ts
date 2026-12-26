import type { Meta, StoryObj } from '@storybook/angular-vite';
import { HomePage } from './home-page';

export default { component: HomePage } satisfies Meta<HomePage>;

/** The whole page. It runs public/stage.js, as `ng serve` does. */
export const Default: StoryObj = {};
