import {
  createVar,
  keyframes,
  style,
  styleVariants,
} from '@vanilla-extract/css';
import { vars } from '@/styles/tokens.css';
import { MOBILE_QUERY } from '@/styles/layout';

const DESKTOP = '(min-width: 900px)';

const bg = createVar();
const glow = createVar();
const fg = createVar();
const fgMuted = createVar();
const line = createVar();
const trackColor = createVar();

// 가운데에서 조명이 켜지듯 무대가 열린다.
const open = keyframes({
  from: { clipPath: 'circle(0% at 50% 45%)' },
  to: { clipPath: 'circle(150% at 50% 45%)' },
});
const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(18px)' },
});
const talk = keyframes({
  from: { opacity: 0, transform: 'scale(0.86)' },
});

export const page = style({
  position: 'relative',
  isolation: 'isolate',
  display: 'flex',
  minHeight: 'calc(100svh - 64px)',
  color: fg,
  overflow: 'clip',
  // 푸터 위의 여백(120)까지 무대를 채운다.
  marginBottom: -120,
});

// 음식점은 어두운 밤, 카페는 밝은 낮
export const themes = styleVariants({
  food: {
    vars: {
      [bg]: '#15171c',
      [glow]: 'rgba(255, 176, 72, 0.22)',
      [fg]: '#ffffff',
      [fgMuted]: 'rgba(255, 255, 255, 0.78)',
      [line]: 'rgba(255, 255, 255, 0.5)',
      [trackColor]: 'rgba(255, 255, 255, 0.2)',
    },
  },
  cafe: {
    vars: {
      [bg]: '#fff4e2',
      [glow]: 'rgba(255, 255, 255, 0.95)',
      [fg]: vars.color.text,
      [fgMuted]: vars.color.textMuted,
      [line]: 'rgba(26, 29, 35, 0.35)',
      [trackColor]: 'rgba(26, 29, 35, 0.12)',
    },
  },
});

export const light = style({
  position: 'absolute',
  inset: 0,
  zIndex: -1,
  background: `radial-gradient(circle at 50% 38%, ${glow}, transparent 58%), ${bg}`,
  animation: `${open} 0.6s ease-out backwards`,
});

export const inner = style({
  width: '100%',
  maxWidth: 1200,
  margin: '0 auto',
  padding: '28px 20px 72px',
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.lg,
  '@media': { [DESKTOP]: { padding: '48px 40px 80px' } },
});

export const centered = style({
  alignItems: 'center',
  justifyContent: 'center',
});
export const asking = style({
  '@media': {
    [DESKTOP]: {
      display: 'grid',
      gridTemplateColumns: '340px 1fr',
      alignItems: 'center',
      gap: 72,
    },
  },
});
export const withResults = style({});

export const host = style({
  display: 'flex',
  alignItems: 'center',
  gap: 22,
  selectors: {
    [`${centered} &`]: { flexDirection: 'column-reverse', gap: 44 },
  },
  '@media': {
    [DESKTOP]: {
      gap: 32,
      selectors: {
        [`${asking} &`]: {
          flexDirection: 'column-reverse',
          gap: 44,
        },
      },
    },
  },
});

export const guide = style({
  flexShrink: 0,
  width: 88,
  selectors: {
    [`${centered} &`]: { width: 'min(56vw, 280px)' },
  },
  '@media': {
    [DESKTOP]: {
      width: 120,
      selectors: { [`${asking} &`]: { width: 260 } },
    },
  },
});

// 말풍선. 꼬리는 캐릭터 쪽을 향한다.
export const speech = style({
  position: 'relative',
  maxWidth: 520,
  padding: '14px 20px',
  borderRadius: 20,
  background: vars.color.surface,
  color: vars.color.text,
  boxShadow: vars.shadow.panel,
  fontSize: 19,
  fontWeight: 700,
  lineHeight: 1.4,
  letterSpacing: '-0.02em',
  wordBreak: 'keep-all',
  animation: `${talk} 0.28s cubic-bezier(0.3, 1.5, 0.6, 1) backwards`,
  transformOrigin: '0 50%',
  outline: 'none',
  '::before': {
    content: '',
    position: 'absolute',
    width: 16,
    height: 16,
    background: vars.color.surface,
    borderRadius: 3,
    transform: 'rotate(45deg)',
    left: -6,
    top: 'calc(50% - 8px)',
  },
  selectors: {
    // 캐릭터가 내려앉은 뒤에 말한다.
    [`${centered} &`]: {
      fontSize: 24,
      textAlign: 'center',
      transformOrigin: '50% 100%',
    },
    [`${centered} &::before`]: {
      left: 'calc(50% - 8px)',
      top: 'auto',
      bottom: -6,
    },
  },
  '@media': {
    [DESKTOP]: {
      fontSize: 24,
      padding: '18px 26px',
      selectors: {
        [`${centered} &`]: { fontSize: 32 },
        [`${asking} &`]: { textAlign: 'center' },
        [`${asking} &::before`]: {
          left: 'calc(50% - 8px)',
          top: 'auto',
          bottom: -6,
        },
      },
    },
  },
});

export const late = style({ animationDelay: '0.6s' });

export const panel = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: vars.space.lg,
  minWidth: 0,
  animation: `${rise} 0.3s ease-out backwards`,
});

export const progressRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  width: '100%',
});
export const back = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: vars.size.touch,
  height: vars.size.touch,
  marginLeft: -10,
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  selectors: { '&:disabled': { display: 'none' } },
});
export const track = style({
  flex: 1,
  height: 8,
  borderRadius: vars.radius.pill,
  background: trackColor,
  overflow: 'hidden',
});
export const bar = style({
  height: '100%',
  borderRadius: vars.radius.pill,
  background: '#f3a53c',
  transition: 'width 0.3s ease',
});
export const count = style({ fontSize: 14, color: fgMuted });

export const options = style({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 12,
  width: '100%',
  '@media': { [DESKTOP]: { gap: 16 } },
});

export const option = style({
  minHeight: 76,
  padding: '12px 14px',
  border: 0,
  borderRadius: 20,
  background: vars.color.surface,
  color: vars.color.text,
  boxShadow: '0 5px 0 rgba(0, 0, 0, 0.16)',
  fontFamily: 'inherit',
  fontSize: 17,
  fontWeight: 700,
  lineHeight: 1.3,
  wordBreak: 'keep-all',
  cursor: 'pointer',
  transition: 'transform 0.12s ease, box-shadow 0.12s ease',
  selectors: {
    '&:hover': {
      transform: 'translateY(-3px)',
      boxShadow: '0 8px 0 rgba(0, 0, 0, 0.16)',
    },
    '&:active': {
      transform: 'translateY(4px)',
      boxShadow: '0 1px 0 rgba(0, 0, 0, 0.16)',
    },
    '&:focus-visible': { borderRadius: 20 },
  },
  '@media': { [DESKTOP]: { minHeight: 104, fontSize: 20 } },
});

export const pictured = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
});
export const art = style({
  width: 72,
  height: 72,
  '@media': { [DESKTOP]: { width: 96, height: 96 } },
});

export const hint = style({
  fontSize: 14,
  fontWeight: 500,
  color: vars.color.textMuted,
});

export const chips = style({ display: 'flex', flexWrap: 'wrap', gap: 10 });
export const chip = style({
  minHeight: 48,
  padding: '0 20px',
  border: `1.5px solid ${line}`,
  borderRadius: vars.radius.pill,
  background: 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: 16,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background-color 0.15s ease, color 0.15s ease',
  selectors: {
    '&:focus-visible': { borderRadius: vars.radius.pill },
    // 색만으로 알리지 않는다.
    '&[aria-pressed="true"]': {
      borderColor: '#f3a53c',
      background: '#f3a53c',
      color: vars.color.text,
    },
    '&[aria-pressed="true"]::before': { content: '✓ ' },
  },
});

const button = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 52,
  padding: '0 24px',
  borderRadius: vars.radius.md,
  fontFamily: 'inherit',
  fontSize: 16,
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'transform 0.12s ease',
  selectors: { '&:active': { transform: 'scale(0.97)' } },
});
export const primary = style([
  button,
  { border: 0, background: '#f3a53c', color: vars.color.text },
]);
export const secondary = style([
  button,
  {
    border: `1.5px solid ${line}`,
    background: 'transparent',
    color: 'inherit',
  },
]);
export const textButton = style({
  minHeight: vars.size.touch,
  padding: 0,
  border: 0,
  background: 'transparent',
  color: fgMuted,
  fontFamily: 'inherit',
  fontSize: 16,
  textDecoration: 'underline',
  textUnderlineOffset: 4,
  cursor: 'pointer',
});

export const row = style({ display: 'flex', flexWrap: 'wrap', gap: 12 });
export const summary = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: 'none',
});
export const tag = style({
  padding: '6px 14px',
  borderRadius: vars.radius.pill,
  background: trackColor,
  fontSize: 15,
  fontWeight: 600,
});

export const results = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.space.lg,
});
export const notice = style({
  fontSize: 14,
  color: fgMuted,
  wordBreak: 'keep-all',
});
export const cards = style({
  display: 'grid',
  gap: 20,
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '@media': {
    [DESKTOP]: { gridTemplateColumns: '1.25fr 1fr 1fr', alignItems: 'stretch' },
    [MOBILE_QUERY]: { gap: 16 },
  },
});
