import { mergeConfig } from 'vite';
import type { StorybookConfig } from '@storybook/angular-vite';

const config: StorybookConfig = {
  framework: '@storybook/angular-vite',
  addons: ['@storybook/addon-docs'],
  stories: [{ directory: '../src/app', files: '**/*.stories.ts' }],
  // the fonts, pictures and scripts of the site, at the same addresses
  staticDirs: ['../public'],
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // the same short names as `paths` in tsconfig.json: Vite does not read them for files that tsconfig.app.json leaves out
  viteFinal: (vite) => mergeConfig(vite, { resolve: { alias: [{ find: /^@(content|core|shared)\//, replacement: `${import.meta.dirname}/../src/app/$1/` }] } }),
};
export default config;
