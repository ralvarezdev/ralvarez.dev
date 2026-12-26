import type { StorybookConfig } from '@storybook-astro/framework';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx|js|jsx|mjs)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook-astro/framework',
  staticDirs: [{ from: '../mockups', to: 'mockups' }, '../public'],
  core: { disableTelemetry: true },
};

export default config;
