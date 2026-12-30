import {
  globalStyle,
  keyframes,
  style,
  styleVariants,
} from '@vanilla-extract/css';

// 아래에서 튀어 올라 납작해졌다가 제 모양으로 돌아온다.
const pop = keyframes({
  '0%': { transform: 'translateY(90%) scale(0.2)', opacity: 0 },
  '45%': { transform: 'translateY(-26%) scale(0.88, 1.2)', opacity: 1 },
  '65%': { transform: 'translateY(0) scale(1.14, 0.86)' },
  '82%': { transform: 'translateY(-4%) scale(0.97, 1.04)' },
  '100%': { transform: 'none' },
});
// 등장할 때 뒤의 빛이 먼저 터지고 고리가 퍼진다.
const burst = keyframes({
  '0%': { transform: 'scale(0)' },
  '60%': { transform: 'scale(1.12)' },
  '100%': { transform: 'none' },
});
const spread = keyframes({
  '0%': { transform: 'scale(0.6)', opacity: 0.9 },
  '100%': { transform: 'scale(2.3)', opacity: 0 },
});
const breathe = keyframes({
  '0%, 100%': { transform: 'none' },
  '50%': { transform: 'scale(1.025, 0.975)' },
});
const tilt = keyframes({
  '0%, 100%': { transform: 'rotate(-5deg)' },
  '50%': { transform: 'rotate(5deg)' },
});
const jump = keyframes({
  '0%, 100%': { transform: 'scale(1.08, 0.92)' },
  '45%': { transform: 'translateY(-20%) scale(0.95, 1.07)' },
});
const shrink = keyframes({
  '0%, 100%': { transform: 'none' },
  '30%, 70%': { transform: 'scale(1.06, 0.88)' },
});

export const stage = style({
  position: 'relative',
  width: '100%',
  aspectRatio: '1',
});

// 까만 캐릭터가 어두운 배경에서도 보이도록 뒤에 빛을 둔다.
export const halo = style({
  position: 'absolute',
  inset: '-9%',
  borderRadius: '50%',
  background:
    'radial-gradient(circle at 38% 30%, #fff3d6 0%, #ffd27d 42%, #f3a53c 100%)',
  boxShadow:
    '0 0 90px rgba(255, 184, 82, 0.45), inset -14px -18px 40px rgba(168, 92, 12, 0.28)',
  animation: `${burst} 0.45s ease-out backwards`,
});

export const ring = style({
  position: 'absolute',
  inset: '-9%',
  borderRadius: '50%',
  border: '10px solid #ffd27d',
  opacity: 0,
  animation: `${spread} 0.8s ease-out 0.25s backwards`,
});

export const shadow = style({
  position: 'absolute',
  left: '22%',
  right: '22%',
  bottom: '3%',
  height: '7%',
  borderRadius: '50%',
  background: 'rgba(64, 32, 0, 0.32)',
  filter: 'blur(5px)',
});

export const body = style({
  position: 'absolute',
  zIndex: 1,
  inset: '10% 12% 7%',
  transformOrigin: '50% 100%',
});
globalStyle(`${body} svg`, {
  display: 'block',
  width: '100%',
  height: '100%',
});

export const moods = styleVariants({
  hello: {
    animation: `${pop} 0.8s cubic-bezier(0.3, 0.7, 0.3, 1) 0.2s backwards, ${breathe} 2.6s ease-in-out 1s infinite`,
  },
  ask: { animation: `${breathe} 2.6s ease-in-out infinite` },
  think: { animation: `${tilt} 0.7s ease-in-out infinite` },
  happy: { animation: `${jump} 0.5s ease-in-out 3` },
  sorry: { animation: `${shrink} 0.7s ease-in-out` },
});
