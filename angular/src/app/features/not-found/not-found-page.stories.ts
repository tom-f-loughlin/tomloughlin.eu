import type { Meta, StoryObj } from '@storybook/angular-vite';
import { NotFoundPage } from './not-found-page';

// the page sets its own space around the edge, which `fullscreen` would remove
export default { component: NotFoundPage, parameters: { layout: 'none' } } satisfies Meta<NotFoundPage>;

/** This page exists in English only. */
export const Default: StoryObj = {};
