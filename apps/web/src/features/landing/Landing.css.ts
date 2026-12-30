import { keyframes, style } from '@vanilla-extract/css';

const REDUCED = '(prefers-reduced-motion: reduce)';
const WIDE = '(min-width: 768px)';

// 이 구역이 화면보다 긴 만큼 이야기가 진행된다.
export const track = style({
  position: 'relative',
  height: '560vh',
  '@media': { [REDUCED]: { height: 'auto' } },
});

export const stage = style({
  position: 'sticky',
  top: 0,
  height: '100svh',
  minHeight: 520,
  overflow: 'hidden',
  color: '#ffffff',
  background: '#18224a',
  '@media': { [REDUCED]: { position: 'relative' } },
});

const layer = style({ position: 'absolute', inset: 0 });

// 밤 위에 새벽 하늘을 겹쳐 두고 스크롤에 따라 진하게 한다.
export const night = style([
  layer,
  {
    background:
      'linear-gradient(180deg, #131b3f 0%, #26356f 62%, #4a4f8c 100%)',
  },
]);
export const dawn = style([
  layer,
  {
    opacity: 0,
    background:
      'linear-gradient(180deg, #24407f 0%, #5269a8 42%, #d98a76 76%, #ffbf7d 100%)',
  },
]);

const orb = style({
  position: 'absolute',
  top: 0,
  borderRadius: '50%',
  width: 'clamp(64px, 9vw, 120px)',
  aspectRatio: '1',
});
export const moon = style([
  orb,
  {
    left: '14%',
    background: '#f6f1dc',
    boxShadow: '0 0 70px rgba(246,241,220,.45)',
  },
]);
export const sun = style([
  orb,
  {
    right: '14%',
    background: '#e2473a',
    boxShadow: '0 0 80px rgba(255,140,90,.6)',
  },
]);

export const ridge = style({
  position: 'absolute',
  left: '-4%',
  bottom: 0,
  width: '108%',
  height: '58%',
});

export const copy = style({
  position: 'absolute',
  left: 0,
  right: 0,
  zIndex: 4,
  padding: '0 24px',
  textAlign: 'center',
  wordBreak: 'keep-all',
  pointerEvents: 'none',
});

export const intro = style([copy, { top: '21%' }]);
export const middle = style([copy, { top: '41%', opacity: 0 }]);
export const upper = style([copy, { top: '15%', opacity: 0 }]);
export const ending = style([
  copy,
  { top: '12%', opacity: 0, '@media': { [WIDE]: { top: '13%' } } },
]);

export const title = style({
  fontSize: 'clamp(42px, 8.2vw, 116px)',
  fontWeight: 800,
  lineHeight: 1.08,
  letterSpacing: '-0.045em',
  textWrap: 'balance',
});
export const line = style({
  fontSize: 'clamp(32px, 5vw, 68px)',
  fontWeight: 800,
  lineHeight: 1.16,
  letterSpacing: '-0.035em',
  textWrap: 'balance',
});
export const lead = style({
  maxWidth: 520,
  margin: '20px auto 0',
  fontSize: 'clamp(16px, 1.5vw, 20px)',
  lineHeight: 1.55,
});

// 문장은 단어마다 차례로 떠오른다. --in은 문장의 진행(0~1), --i는 단어의 차례다.
export const word = style({
  display: 'inline-block',
  whiteSpace: 'pre',
  vars: { '--own': 'clamp(0, calc(var(--in, 1) * 3 - var(--i, 0)), 1)' },
  opacity: 'var(--own)',
  transform: 'translateY(calc((1 - var(--own)) * 0.6em))',
});

export const tile = style({
  position: 'absolute',
  left: '50%',
  top: '50%',
  zIndex: 2,
  display: 'grid',
  placeItems: 'center',
  width: 'clamp(62px, 8.4vw, 118px)',
  aspectRatio: '4 / 5',
  borderRadius: 14,
  opacity: 0,
  boxShadow: '0 10px 30px rgba(10, 16, 44, 0.32)',
  willChange: 'transform',
});
export const tileIcon = style({ width: '52%' });

// 캐릭터가 서는 자리. 아래 가운데가 기준이다.
export const hero = style({
  position: 'absolute',
  left: 0,
  top: 0,
  zIndex: 3,
  width: 0,
  height: 0,
  willChange: 'transform',
});
export const heroBody = style({
  position: 'absolute',
  left: -110,
  bottom: 0,
  width: 220,
  height: 227,
  transformOrigin: '50% 100%',
});
export const heroShadow = style({
  position: 'absolute',
  left: -78,
  bottom: -10,
  width: 156,
  height: 24,
  borderRadius: '50%',
  background: 'rgba(12, 20, 40, 0.36)',
  filter: 'blur(5px)',
});

export const pick = style({
  position: 'absolute',
  left: '50%',
  top: '52%',
  zIndex: 2,
  width: 'clamp(104px, 17vw, 218px)',
  aspectRatio: '4 / 5',
  display: 'flex',
  flexDirection: 'column',
  padding: 'clamp(12px, 1.5vw, 20px)',
  borderRadius: 20,
  color: '#1a1d23',
  background: '#ffffff',
  boxShadow: '0 18px 50px rgba(20, 24, 60, 0.35)',
  opacity: 0,
  willChange: 'transform',
});
export const pickIcon = style({ width: '46%', margin: 'auto' });
export const pickName = style({
  fontSize: 'clamp(14px, 1.4vw, 19px)',
  fontWeight: 800,
  letterSpacing: '-0.02em',
  textAlign: 'center',
});

export const actions = style({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 10,
  marginTop: 26,
  pointerEvents: 'auto',
});
const cta = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 52,
  padding: '0 26px',
  borderRadius: 999,
  fontSize: 17,
  fontWeight: 700,
  transition: 'transform 0.15s ease',
  selectors: { '&:active': { transform: 'scale(0.96)' } },
});
export const ctaMain = style([
  cta,
  { background: '#ffffff', color: '#1a1d23' },
]);
export const ctaSub = style([
  cta,
  { background: 'rgba(16, 22, 52, 0.55)', color: '#ffffff' },
]);

const nudge = keyframes({
  '0%, 100%': { transform: 'translateY(0)' },
  '50%': { transform: 'translateY(8px)' },
});
export const cue = style({
  position: 'absolute',
  left: '50%',
  bottom: 22,
  zIndex: 4,
  width: 26,
  marginLeft: -13,
  animation: `${nudge} 1.8s ease-in-out infinite`,
  '@media': { [REDUCED]: { display: 'none' } },
});
