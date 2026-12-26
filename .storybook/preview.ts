import { definePreview } from '@storybook-astro/framework';
import '../src/styles/tokens.css';
import '../src/styles/global.css';
import '../src/styles/type.css';
import '../src/styles/fonts/inter.css';
import { ATTR } from '../src/lib/fx/constants';
import { DEFAULT_THEME, themes } from '../src/lib/themes';

const paletteItems = themes.map((theme) => ({ value: theme.id, title: theme.label }));

export default definePreview({
  parameters: { layout: 'centered', a11y: { test: 'error' } },
  globalTypes: {
    palette: {
      description: 'The site palette',
      toolbar: {
        title: 'Palette',
        icon: 'paintbrush',
        items: paletteItems,
        dynamicTitle: true,
      },
    },
    motion: {
      description: 'Reduced motion',
      toolbar: {
        title: 'Motion',
        icon: 'mirror',
        items: [
          { value: 'on', title: 'On' },
          { value: 'reduced', title: 'Reduced' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { palette: DEFAULT_THEME, motion: 'on' },
  decorators: [
    // Static builds render stories server-side, where there is no document;
    // the palette is only applied in the browser canvas.
    (Story, context) => {
      if (typeof document !== 'undefined') {
        const root = document.documentElement;
        root.setAttribute('data-theme', String(context.globals.palette ?? DEFAULT_THEME));
        if (context.globals.motion === 'reduced') root.setAttribute(ATTR.reduce, 'true');
        else root.removeAttribute(ATTR.reduce);
      }
      return Story();
    },
  ],
});
