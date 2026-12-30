import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '@/styles/tokens.css';

const deal = keyframes({
  from: { opacity: 0, transform: 'translateY(40px) rotate(-3deg) scale(0.94)' },
});

export const card = style({
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  borderRadius: 24,
  background: vars.color.surface,
  color: vars.color.text,
  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.18)',
  animation: `${deal} 0.4s cubic-bezier(0.25, 1.2, 0.5, 1) backwards`,
  selectors: {
    '&:nth-child(2)': { animationDelay: '0.09s' },
    '&:nth-child(3)': { animationDelay: '0.18s' },
  },
});
export const lead = style({});

export const picture = style({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 168,
  selectors: { [`${lead} &`]: { height: 200 } },
  '@media': {
    '(min-width: 900px)': {
      height: 200,
    },
  },
});
export const art = style({
  width: 132,
  height: 132,
  filter: 'drop-shadow(0 12px 12px rgba(60, 30, 0, 0.22))',
  selectors: { [`${lead} &`]: { width: 164, height: 164 } },
});
export const tones = styleVariants({
  soup: { background: '#f6cf94' },
  grill: { background: '#f7b9a4' },
  noodle: { background: '#ffdf8f' },
  seafood: { background: '#c3e6f3' },
  street: { background: '#ffd2c2' },
  greens: { background: '#d3eab8' },
  coffee: { background: '#e5c8ae' },
  tea: { background: '#dcecc3' },
  dessert: { background: '#ffd6dc' },
  view: { background: '#c9e4f2' },
});

export const badge = style({
  position: 'absolute',
  top: 14,
  left: 14,
  padding: '5px 12px',
  borderRadius: vars.radius.pill,
  background: vars.color.surface,
  fontSize: 14,
  fontWeight: 700,
});
export const bestBadge = style({
  background: vars.color.ink,
  color: vars.color.primaryText,
});
export const sample = style({
  position: 'absolute',
  top: 14,
  right: 14,
  padding: '5px 10px',
  borderRadius: vars.radius.pill,
  background: 'rgba(255, 255, 255, 0.6)',
  color: vars.color.text,
  fontSize: 14,
});

export const body = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: '18px 20px 20px',
});
export const place = style({ fontSize: 14, color: vars.color.textMuted });
export const name = style({
  fontSize: 22,
  fontWeight: 800,
  lineHeight: 1.25,
  letterSpacing: '-0.02em',
  wordBreak: 'keep-all',
});
export const blurb = style({ fontSize: 15, wordBreak: 'keep-all' });
export const reasons = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 6,
  margin: '4px 0 0',
  padding: 0,
  listStyle: 'none',
});
export const reason = style({
  padding: '4px 10px',
  borderRadius: vars.radius.pill,
  background: '#fff0d6',
  fontSize: 14,
  fontWeight: 600,
});

export const actions = style({
  display: 'flex',
  gap: 8,
  marginTop: 'auto',
  paddingTop: 12,
});
const action = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  minHeight: vars.size.touch,
  padding: '0 16px',
  border: 0,
  borderRadius: vars.radius.md,
  background: vars.color.surfaceMuted,
  color: vars.color.text,
  fontFamily: 'inherit',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'transform 0.12s ease',
  selectors: { '&:active': { transform: 'scale(0.96)' } },
});
export const like = style([
  action,
  { selectors: { '&[aria-pressed="true"]': { color: '#e5384c' } } },
]);
export const swap = style([action, { flex: 1 }]);
