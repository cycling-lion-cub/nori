import {
  createVar,
  globalStyle,
  keyframes,
  style,
  styleVariants,
} from '@vanilla-extract/css';

const ink = createVar();
const soft = createVar();
const panel = createVar();
const fill = createVar();
const fillInk = createVar();
const glow = createVar();
const WIDE = '(min-width: 768px)';

export const stage = style({
  position: 'relative',
  display: 'grid',
  alignItems: 'center',
  minHeight: 'calc(100svh - 64px)',
  padding: '32px 20px 56px',
  overflow: 'hidden',
  color: ink,
});

// 음식점은 어두운 밤에서, 카페는 밝은 아침에서 등장한다.
export const tone = styleVariants({
  food: {
    background: '#121a3c',
    vars: {
      [ink]: '#ffffff',
      [soft]: '#c3cbea',
      [panel]: '#222d5e',
      [fill]: '#ffffff',
      [fillInk]: '#121a3c',
      [glow]: '#33438a',
    },
  },
  cafe: {
    background: '#cfe8e2',
    vars: {
      [ink]: '#17302e',
      [soft]: '#3d5f5b',
      [panel]: '#ffffff',
      [fill]: '#17302e',
      [fillInk]: '#ffffff',
      [glow]: '#f4fbf6',
    },
  },
});

// 조명이 켜지듯 가운데에서 퍼진다.
const open = keyframes({
  from: { clipPath: 'circle(0% at 50% 38%)' },
  to: { clipPath: 'circle(120% at 50% 38%)' },
});
export const light = style({
  position: 'absolute',
  inset: 0,
  background: `radial-gradient(circle at 50% 34%, ${glow} 0%, transparent 62%)`,
  animation: `${open} 0.9s cubic-bezier(0.3, 0, 0.1, 1) backwards`,
});

export const layout = style({
  position: 'relative',
  width: '100%',
  maxWidth: 860,
  margin: '0 auto',
  textAlign: 'center',
});
export const layoutDone = style([
  layout,
  { maxWidth: 1120, alignSelf: 'start' },
]);

export const buddy = style({
  position: 'relative',
  width: 'clamp(150px, 24vh, 230px)',
  margin: '0 auto 22px',
});
export const buddySmall = style([buddy, { width: 104, marginBottom: 12 }]);

const dropIn = keyframes({
  '0%': { transform: 'translateY(-90vh) scale(0.9, 1.15)' },
  '46%': { transform: 'translateY(0) scale(0.94, 1.1)' },
  '56%': { transform: 'translateY(0) scale(1.24, 0.7)' },
  '72%': { transform: 'translateY(-34px) scale(0.95, 1.08)' },
  '86%': { transform: 'translateY(0) scale(1.08, 0.91)' },
  '100%': { transform: 'translateY(0) scale(1, 1)' },
});
export const drop = style({
  position: 'relative',
  zIndex: 1,
  transformOrigin: '50% 100%',
  animation: `${dropIn} 0.95s cubic-bezier(0.4, 0, 0.5, 1) 0.15s backwards`,
});
const gulpIn = keyframes({
  '0%, 38%': { transform: 'scale(1, 1)' },
  '55%': { transform: 'scale(1.18, 0.82)' },
  '75%': { transform: 'scale(0.93, 1.1)' },
  '100%': { transform: 'scale(1, 1)' },
});
export const gulp = style({
  transformOrigin: '50% 100%',
  animation: `${gulpIn} 0.8s ease-out`,
});
const rummage = keyframes({
  '0%, 100%': { transform: 'rotate(-6deg) scale(1.05, 0.95)' },
  '50%': { transform: 'rotate(6deg) scale(0.96, 1.05)' },
});
export const shake = style({
  transformOrigin: '50% 100%',
  animation: `${rummage} 0.24s ease-in-out infinite`,
});
export const shadow = style({
  position: 'absolute',
  left: '16%',
  bottom: -8,
  width: '68%',
  height: 18,
  borderRadius: '50%',
  background: 'rgba(8, 14, 34, 0.3)',
  filter: 'blur(5px)',
});

const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(18px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});
export const talk = style({});
export const hello = style({
  animation: `${rise} 0.45s ease-out 0.8s backwards`,
});
export const heading = style({
  fontSize: 'clamp(27px, 4.4vw, 46px)',
  fontWeight: 800,
  lineHeight: 1.22,
  letterSpacing: '-0.035em',
  wordBreak: 'keep-all',
  textWrap: 'balance',
  outline: 'none',
  animation: `${rise} 0.35s ease-out backwards`,
});
export const sub = style({
  marginTop: 10,
  color: soft,
  fontSize: 17,
  wordBreak: 'keep-all',
});
export const count = style({
  marginBottom: 6,
  color: soft,
  fontSize: 15,
  fontVariantNumeric: 'tabular-nums',
});
export const doneHead = style({ marginBottom: 28 });

export const row = style({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 10,
  marginTop: 26,
});
export const rowCenter = style([row, { marginTop: 32 }]);

const press = {
  transition: 'transform 0.15s ease, background-color 0.15s ease',
  cursor: 'pointer',
  fontFamily: 'inherit',
  selectors: { '&:active': { transform: 'scale(0.96)' } },
} as const;

export const primary = style([
  press,
  {
    minHeight: 52,
    padding: '0 26px',
    border: 0,
    borderRadius: 999,
    background: fill,
    color: fillInk,
    fontSize: 17,
    fontWeight: 700,
  },
]);
export const quiet = style([
  primary,
  { background: panel, color: ink, fontWeight: 600 },
]);
export const back = style([
  press,
  {
    minHeight: 44,
    marginTop: 18,
    padding: '0 16px',
    border: 0,
    background: 'none',
    color: soft,
    fontSize: 15,
  },
]);

export const options = style({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 12,
  marginTop: 26,
});
const pop = keyframes({
  '0%': { opacity: 0, transform: 'translateY(26px) scale(0.86)' },
  '65%': { opacity: 1, transform: 'translateY(-5px) scale(1.03)' },
  '100%': { opacity: 1, transform: 'none' },
});
export const option = style([
  press,
  {
    minHeight: 56,
    padding: '0 24px',
    border: 0,
    borderRadius: 999,
    background: panel,
    color: ink,
    fontSize: 17,
    fontWeight: 700,
    wordBreak: 'keep-all',
    animation: `${pop} 0.45s ease-out backwards`,
    selectors: { '&:hover': { background: fill, color: fillInk } },
  },
]);
export const optionLarge = style([
  option,
  {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: 'calc(50% - 6px)',
    minHeight: 116,
    padding: 14,
    borderRadius: 22,
    '@media': { [WIDE]: { width: 'calc(25% - 9px)', minHeight: 158 } },
  },
]);
export const glyph = style({
  width: 46,
  color: '#fb9a3c',
  vars: { '--glyph-line': '#7a3412' },
});

export const results = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 12,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  textAlign: 'left',
  '@media': {
    '(min-width: 900px)': {
      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
      gap: 18,
    },
  },
});
// 위에 있는 주머니에서 하나씩 튀어나온다.
const spring = keyframes({
  '0%': {
    opacity: 0,
    transform: 'translateY(-190px) rotate(-22deg) scale(0.15)',
  },
  '60%': { opacity: 1, transform: 'translateY(16px) rotate(3deg) scale(1.04)' },
  '100%': { opacity: 1, transform: 'none' },
});
export const card = style({
  padding: 10,
  borderRadius: 22,
  background: '#ffffff',
  color: '#1a1d23',
  animation: `${spring} 0.6s cubic-bezier(0.25, 0.7, 0.3, 1) backwards`,
  animationDelay: 'calc(var(--n) * 110ms)',
});
export const picture = style({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  aspectRatio: '4 / 3',
  borderRadius: 14,
  color: '#c9471b',
  background: '#ffdca8',
  vars: { '--glyph-line': '#ffdca8' },
});
globalStyle(`${results} > li:nth-child(4n + 2) ${picture}`, {
  color: '#1f6f73',
  background: '#c9ebe0',
  vars: { '--glyph-line': '#c9ebe0' },
});
globalStyle(`${results} > li:nth-child(4n + 3) ${picture}`, {
  color: '#a32c48',
  background: '#ffd3d6',
  vars: { '--glyph-line': '#ffd3d6' },
});
globalStyle(`${results} > li:nth-child(4n) ${picture}`, {
  color: '#33559a',
  background: '#d3e0fa',
  vars: { '--glyph-line': '#d3e0fa' },
});
export const pictureGlyph = style({ width: '44%' });
export const sample = style({
  position: 'absolute',
  left: 8,
  top: 8,
  padding: '2px 9px',
  borderRadius: 999,
  background: '#1a1d23',
  color: '#ffffff',
  fontSize: 14,
});
export const name = style({
  margin: '12px 4px 0',
  fontSize: 18,
  fontWeight: 800,
  lineHeight: 1.3,
  letterSpacing: '-0.02em',
  wordBreak: 'keep-all',
});
export const note = style({
  margin: '4px 4px 0',
  color: '#596273',
  fontSize: 15,
  lineHeight: 1.45,
  wordBreak: 'keep-all',
});
export const why = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 5,
  margin: '10px 2px 4px',
});
export const tag = style({
  padding: '3px 10px',
  borderRadius: 999,
  background: '#eceef2',
  fontSize: 14,
  fontWeight: 600,
});
