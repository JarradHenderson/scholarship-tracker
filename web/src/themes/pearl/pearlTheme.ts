import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// "Pearl": a quiet, system-type look. Light gray page, white surfaces,
// near-black text, one rose accent used sparingly for the 27 Dresses link.
const ROSE = '#D6246E';
const INK = '#1D1D1F';
const GRAY = '#6E6E73';

export const colorModes = ['light'];

export const pearlTheme = defineTheme({
  name: 'pearl',
  extends: neutralTheme,
  palette: themePalette({
    accent: ROSE,
    neutral: '#86868B',
    success: '#248A3D',
    warning: '#C93400',
    danger: '#D70015',
    vibrancy: 40,
    recipe: 'astryx-oklch-v2',
  }),
  typography: {
    scale: {base: 16, ratio: 1.25},
    body: {
      family: 'Inter',
      fallbacks: 'system-ui, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif',
    },
    heading: {
      family: 'Inter',
      fallbacks: 'system-ui, -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif',
    },
  },
  radius: {base: 10, multiplier: 1.8},
  tokens: {
    '--color-accent': [ROSE, ROSE],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-text-primary': [INK, INK],
    '--color-text-secondary': [GRAY, GRAY],
    '--color-background-page': ['#F5F5F7', '#F5F5F7'],
    '--color-background-surface': ['#FFFFFF', '#FFFFFF'],
    '--color-background-muted': ['#F5F5F7', '#F5F5F7'],
    '--color-border': ['#E5E5EA', '#E5E5EA'],
  },
  components: {
    button: {
      base: {borderRadius: '9999px', fontWeight: '500', letterSpacing: '-0.01em'},
    },
    card: {
      base: {
        borderWidth: '0',
        borderRadius: '22px',
        boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 10px 30px rgba(0,0,0,0.05)',
      },
    },
    heading: {
      base: {letterSpacing: '-0.025em'},
    },
    'top-nav': {
      base: {
        backgroundColor: 'rgba(251,251,253,0.72)',
        backdropFilter: 'saturate(180%) blur(20px)',
        WebkitBackdropFilter: 'saturate(180%) blur(20px)',
        borderBottom: '1px solid rgba(0,0,0,0.08)',
      },
    },
    'top-nav-item': {
      base: {fontWeight: '400', fontSize: '0.8125rem', letterSpacing: '-0.01em'},
    },
    token: {
      base: {fontWeight: '500'},
    },
  },
});
