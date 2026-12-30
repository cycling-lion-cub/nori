import { style, styleVariants } from '@vanilla-extract/css';
import { STILL, WIDE } from './progress';
import { INK } from './shared.css';

const LAST = 3;

export const scene = style({ position: 'relative', background: INK });

// 판 i는 --p가 i/3일 때 화면을 꽉 채운다. 다음 판이 덮는 만큼 뒤로 물러난다.
const arrive = `clamp(0, var(--p) * ${LAST} - var(--i) + 1, 1)`;
const covered = `clamp(0, var(--p) * ${LAST} - var(--i), 1)`;

const base = style({
  position: 'sticky',
  top: 0,
  height: '100svh',
  minHeight: 560,
  borderRadius: '32px 32px 0 0',
  overflow: 'hidden',
  color: '#ffffff',
  '@media': { [STILL]: { position: 'relative', borderRadius: 0 } },
});

export const panel = styleVariants(
  {
    festival: { background: '#bf322b' },
    travel: { background: '#2b4c7e' },
    food: { background: '#f5bd45', color: INK },
    cafe: { background: '#20242c' },
  },
  (colors) => [base, colors],
);

export const inner = style({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '3svh',
  maxWidth: 1240,
  height: '100%',
  margin: '0 auto',
  padding: '72px 28px 40px',
  transformOrigin: '50% 20%',
  willChange: 'transform, opacity',
  transform: `scale(calc(1 - 0.1 * ${covered}))`,
  opacity: `calc(1 - 0.6 * ${covered})`,
  '@media': {
    [WIDE]: {
      flexDirection: 'row-reverse',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '64px 56px 0',
    },
    [STILL]: { transform: 'none', opacity: 1 },
  },
});

export const copy = style({
  position: 'relative',
  '@media': { [WIDE]: { flex: 1 } },
});

export const name = style({
  marginBottom: 14,
  fontSize: 'clamp(56px, 17vw, 88px)',
  fontWeight: 900,
  lineHeight: 1,
  letterSpacing: '-0.05em',
  transform: `translateX(calc(30vw * (1 - ${arrive})))`,
  '@media': {
    [WIDE]: { marginBottom: 28, fontSize: 'clamp(88px, 11.5vw, 176px)' },
    [STILL]: { transform: 'none' },
  },
});

export const line = style({ maxWidth: 440, marginBottom: 28 });

// 판이 올라오는 동안 그림은 더 늦게, 돌면서 자리를 잡는다.
export const art = style({
  width: 'min(64vw, 38svh)',
  aspectRatio: '1',
  margin: '0 auto',
  transform: `translateY(calc(45% * (1 - ${arrive}))) rotate(calc(-28deg * (1 - ${arrive}) + 10deg * ${covered}))`,
  position: 'relative',
  willChange: 'transform',
  // 그림자는 filter 대신 그라데이션으로 깐다. 움직이는 그림에 filter를 걸면 스크롤이 끊긴다.
  selectors: {
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: '78% 4% -12%',
      background:
        'radial-gradient(closest-side, rgba(0, 0, 0, 0.32), transparent)',
    },
  },
  '@media': {
    [WIDE]: { flex: 'none', width: 'min(38vw, 62svh)', margin: 0 },
    [STILL]: { transform: 'none' },
  },
});
