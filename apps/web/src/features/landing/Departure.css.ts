import { style } from '@vanilla-extract/css';
import { ramp, STILL, WIDE } from './progress';
import { INK } from './shared.css';

const grow = ramp(0, 0.6);

export const scene = style({
  height: '260svh',
  background: '#20242c',
  '@media': { [STILL]: { height: 'auto' } },
});

export const stage = style({ color: '#ffffff', background: '#20242c' });

export const window = style({
  position: 'absolute',
  inset: 0,
  clipPath: `inset(calc(24% * (1 - ${grow})) calc(18% * (1 - ${grow})) round calc(36px * (1 - ${grow})))`,
  background: INK,
  '@media': { [STILL]: { clipPath: 'none' } },
});

export const photo = style({
  objectFit: 'cover',
  objectPosition: '82% 50%',
  transform: `scale(calc(1.25 - 0.25 * ${grow}))`,
  '@media': {
    [WIDE]: { objectPosition: '50% 50%' },
    [STILL]: { transform: 'none' },
  },
});

export const shade = style({
  position: 'absolute',
  inset: 0,
  background:
    'linear-gradient(180deg, rgba(16, 20, 32, 0.62) 0%, rgba(16, 20, 32, 0.4) 55%, rgba(16, 20, 32, 0.12) 100%)',
  opacity: `calc(0.4 + 0.6 * ${grow})`,
});

export const copy = style({
  position: 'absolute',
  top: '24svh',
  left: 0,
  right: 0,
  padding: '0 24px',
  textAlign: 'center',
  opacity: ramp(0.36, 0.6),
  transform: `translateY(calc(60px * (1 - ${ramp(0.36, 0.64)})))`,
  '@media': { [STILL]: { opacity: 1, transform: 'none' } },
});

export const actions = style({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 12,
  marginTop: 32,
});

// 왼쪽에서 콩콩 뛰어 들어와 해를 바라보는 자리에 선다.
export const mascot = style({
  position: 'absolute',
  left: '50%',
  bottom: '7svh',
  width: 'clamp(120px, 22svh, 220px)',
  transform: `translateX(calc(-50% - 80vw * (1 - ${ramp(0.5, 0.85)})))`,
  '@media': { [STILL]: { transform: 'translateX(-50%)' } },
});
