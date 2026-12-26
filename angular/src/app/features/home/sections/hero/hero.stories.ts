import type { Meta, StoryObj } from '@storybook/angular-vite';
import { homeFrame, madeByScript } from '../../../../../../.storybook/home';
import { Hero } from './hero';

export default { component: Hero, decorators: homeFrame } satisfies Meta<Hero>;

export const Default: StoryObj = { parameters: madeByScript('the drawing of the city, the time and the dial') };
