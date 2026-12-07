// Custom styles for the closet's own visuals (dress art, rail, calendar grid).
// Every value comes from a theme token.
import * as stylex from '@stylexjs/stylex';
import { hangerMarker } from './markers.stylex.js';

const fade = stylex.keyframes({ from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } });
const rise = stylex.keyframes({ from: { opacity: 0, transform: 'translateY(24px) scale(0.96)' }, to: { opacity: 1, transform: 'none' } });
const EASE = 'cubic-bezier(0.25, 0.1, 0.25, 1)';
const sway = stylex.keyframes({
  '0%': { transform: 'rotate(0deg)' },
  '30%': { transform: 'rotate(3deg)' },
  '60%': { transform: 'rotate(-2deg)' },
  '85%': { transform: 'rotate(0.8deg)' },
  '100%': { transform: 'rotate(0deg)' },
});
const fall = stylex.keyframes({ from: { transform: 'translateY(-10vh) rotate(0deg)', opacity: 1 }, to: { transform: 'translateY(105vh) rotate(540deg)', opacity: 0.8 } });

export const s = stylex.create({
  script: { fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.3, fontSize: 'var(--font-size-sm)' },
  scriptLg: { fontSize: 'var(--font-size-2xl)' },
  scriptXl: { fontSize: 'var(--font-size-3xl)' },
  accent: { color: 'var(--color-accent)' },
  display: { fontFamily: 'var(--font-family-heading)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 },
  bigNumber: { fontFamily: 'var(--font-family-heading)', fontWeight: 700, letterSpacing: '-0.04em', fontSize: 'var(--font-size-4xl)', lineHeight: 1, color: 'var(--color-text-primary)' },
  tilt: {},
  fade: { animationName: fade, animationDuration: '700ms', animationTimingFunction: EASE, animationFillMode: 'both' },
  rise: (delay) => ({ animationName: rise, animationDuration: '900ms', animationTimingFunction: EASE, animationFillMode: 'both', animationDelay: delay }),

  // Hero and page titles
  heroTop: { paddingTop: 'clamp(3rem, 8vw, 6rem)' },
  eyebrow: { color: 'var(--color-accent)', fontWeight: 600, fontSize: 'var(--font-size-md)', letterSpacing: '-0.01em' },
  heroTitle: { display: 'block', fontWeight: 700, fontSize: 'clamp(2.75rem, 7vw, 5rem)', letterSpacing: '-0.045em', lineHeight: 1.04, color: 'var(--color-text-primary)' },
  heroGradient: {
    display: 'block', fontSize: 'inherit', fontWeight: 'inherit', letterSpacing: 'inherit', lineHeight: 'inherit', backgroundImage: 'linear-gradient(90deg, #D6246E 0%, #A0459B 55%, #5E5CE6 100%)',
    backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', paddingBottom: '0.08em',
  },
  heroSub: { fontSize: 'clamp(1.125rem, 2vw, 1.375rem)', lineHeight: 1.4, letterSpacing: '-0.015em', maxWidth: '40rem', fontWeight: 400 },
  pageTitle: { fontWeight: 700, fontSize: 'clamp(2.5rem, 6vw, 4rem)', letterSpacing: '-0.045em', lineHeight: 1.05, color: 'var(--color-text-primary)' },
  quote: { fontWeight: 600, fontSize: 'clamp(1.125rem, 2.2vw, 1.5rem)', letterSpacing: '-0.02em', lineHeight: 1.35, color: 'var(--color-text-primary)' },
  stage: {
    width: '100%', maxWidth: '60rem', paddingTop: 'var(--spacing-8)', paddingInline: 'var(--spacing-6)', paddingBottom: 'var(--spacing-4)',
    borderRadius: '28px', backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #FBF5F8 100%)',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 20px 50px rgba(0,0,0,0.06)', overflow: 'hidden',
  },
  stageDress: { width: 'clamp(4rem, 11vw, 7.5rem)', height: 'auto', flexShrink: 1, minWidth: 0 },
  brandMark: { width: '1.125rem', height: 'auto' },
  brandText: { letterSpacing: '-0.02em' },
  demoBar: { backgroundColor: 'var(--color-background-surface)', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--color-border)' },
  footer: { borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--color-border)', maxWidth: '80rem', marginInline: 'auto', width: '100%' },
  page: { marginInline: 'auto', width: '100%' },
  sticky: { position: { default: 'sticky', '@media (max-width: 900px)': 'static' }, top: 'var(--spacing-4)' },

  // Brand bar on the login and header
  inkBar: { borderBottomWidth: 'var(--spacing-0-5)', borderBottomStyle: 'solid', borderBottomColor: 'var(--color-text-primary)' },
  quoteBand: {},

  // Art
  dress: { display: 'block', width: '100%', height: 'auto' },
  dressLogin: { display: 'block', width: '100%', maxWidth: '11rem', height: 'auto', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.08))' },
  flower: { width: 'var(--spacing-6)', height: 'var(--spacing-6)', flexShrink: 0 },
  avatarDress: { width: 'var(--spacing-6)', height: 'auto' },
  postDress: { width: '5.5rem', flexShrink: 0 },
  hangerEmpty: { width: '100%', opacity: 0.6 },

  // Stories row: deadline countdown bubbles
  storyRing: {
    width: '4.25rem', height: '4.25rem', borderRadius: 'var(--radius-full)', padding: 'var(--spacing-0-5)',
    backgroundImage: 'linear-gradient(135deg, #D6246E, #5E5CE6)',
  },
  storyRingCalm: { backgroundImage: 'none', backgroundColor: 'var(--color-border-emphasized)' },
  storyInner: {
    width: '100%', height: '100%', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-background-surface)',
    borderWidth: 'var(--spacing-0-5)', borderStyle: 'solid', borderColor: 'var(--color-background-surface)',
  },
  storyUrgent: { backgroundColor: 'var(--color-accent)', color: 'var(--color-on-accent)' },
  storyName: { width: '4.75rem', textAlign: 'center' },
  storyLabel: { width: '100%', textAlign: 'center' },
  noShrink: { flexShrink: 0 },

  // Closet rail
  rail: { position: 'relative', paddingTop: 'var(--spacing-1)' },
  rod: {
    position: 'absolute', insetInline: 0, top: 'var(--spacing-4)', height: 'var(--spacing-1-5)',
    borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-border-emphasized)',
  },
  hanger: { width: '6.5rem', flexShrink: 0, position: 'relative' },
  // Hover a hanger and its dress swings gently from the hook.
  sway: {
    transformOrigin: '50% 2%',
    animationName: {
      default: null,
      [stylex.when.ancestor(':hover', hangerMarker)]: sway,
      [stylex.when.ancestor(':focus-within', hangerMarker)]: sway,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '1.1s',
    animationTimingFunction: 'ease-out',
  },


  // Calendar month grid
  calGrid: { borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--color-border)', borderInlineStartWidth: '1px', borderInlineStartStyle: 'solid', borderInlineStartColor: 'var(--color-border)' },
  calHead: { color: 'var(--color-text-secondary)', textAlign: 'center' },
  calDay: {
    minHeight: '6rem', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--color-border)',
    borderInlineEndWidth: '1px', borderInlineEndStyle: 'solid', borderInlineEndColor: 'var(--color-border)', minWidth: 0,
  },
  calOut: { backgroundColor: '#FAFAFC' },
  calToday: { backgroundColor: 'rgba(214,36,110,0.06)' },

  // Goal breakdown
  swatch: { width: 'var(--spacing-3)', height: 'var(--spacing-3)', borderRadius: 'var(--radius-full)', flexShrink: 0 },
  swAward: { backgroundColor: 'var(--color-accent)' },
  swGift: { backgroundColor: 'var(--color-background-pink)', borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--color-border-pink)' },
  swBonus: { backgroundColor: 'var(--color-warning)' },

  // Weekly streak strip
  week: { flexGrow: 1, height: 'var(--spacing-2)', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-background-muted)' },
  weekDone: { backgroundColor: 'var(--color-accent)' },
  weekNow: { outlineWidth: '1.5px', outlineStyle: 'solid', outlineColor: 'var(--color-accent)', outlineOffset: '2px' },

  // Count tile for "Next up"
  countTile: {
    width: '3.5rem', flexShrink: 0, borderRadius: 'var(--radius-element)', paddingBlock: 'var(--spacing-1)',
    backgroundColor: 'var(--color-background-muted)', color: 'var(--color-text-primary)',
  },
  countUrgent: { backgroundColor: 'var(--color-accent)', color: 'var(--color-on-accent)' },
  onDark: { color: 'inherit' },

  // Confetti
  confetti: { position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 1000 },
  piece: {
    position: 'absolute', top: 0, width: 'var(--spacing-2)', height: 'var(--spacing-3)', borderRadius: 'var(--radius-inner)',
    animationName: fall, animationDuration: '2.6s', animationTimingFunction: 'ease-in', animationFillMode: 'forwards',
  },
  pieceAt: (left, delay, color) => ({ left, animationDelay: delay, backgroundColor: color }),
});

export const cols = stylex.create({
  main: { flexGrow: 1, flexShrink: 1, flexBasis: '28rem', minWidth: 0 },
  side: { flexGrow: { default: 0, '@media (max-width: 900px)': 1 }, flexShrink: 0, flexBasis: '18rem', minWidth: 0 },
  sideWide: { flexGrow: { default: 0, '@media (max-width: 900px)': 1 }, flexShrink: 0, flexBasis: '20rem', minWidth: 0 },
  wideOnly: { display: { default: 'flex', '@media (max-width: 700px)': 'none' } },
  scrollRow: { overflowX: 'auto', paddingBottom: 'var(--spacing-1)' },
  grow: { flexGrow: 1, minWidth: 0 },
  composerInput: { flexGrow: 1, flexBasis: '12rem', minWidth: 0 },
});
