import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// The poster palette: bridal white, ink black, hot pink.
const PINK = '#D4006F';
const INK = '#141414';

export const colorModes = ['light'];

export const closetTheme = defineTheme({
  name: 'closet',
  extends: neutralTheme,
  palette: themePalette({
    accent: PINK,
    neutral: '#7A6B72',
    success: '#2F8F5B',
    warning: '#C27A00',
    danger: '#C23B3B',
    vibrancy: 55,
    recipe: 'astryx-oklch-v2',
  }),
  typography: {
    scale: {base: 15, ratio: 1.22},
    body: {
      family: 'Nunito Sans',
      fallbacks: 'system-ui, -apple-system, Segoe UI, sans-serif',
    },
    heading: {
      family: 'Playfair Display',
      fallbacks: 'Georgia, serif',
    },
  },
  radius: {base: 6, multiplier: 1.6},
  tokens: {
    '--color-accent': [PINK, PINK],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-text-primary': [INK, INK],
    '--color-background-page': ['#FBF7F8', '#FBF7F8'],
    '--color-background-surface': ['#FFFFFF', '#FFFFFF'],
  },
  components: {
    button: {
      base: {borderRadius: '9999px', fontWeight: '700'},
    },
    card: {
      base: {borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--color-border)'},
    },
  },
});
