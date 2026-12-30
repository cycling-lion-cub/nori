import { keyframes, style, styleVariants } from '@vanilla-extract/css';

const still = {
  '(prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' },
} as const;

export const figure = style({
  display: 'block',
  width: '100%',
  height: '100%',
  overflow: 'visible',
});

const breathe = keyframes({
  '0%, 100%': { transform: 'scale(1, 1)' },
  '50%': { transform: 'scale(1.025, 0.97)' },
});
// 갸웃: 한쪽으로 기울여 잠깐 바라보고, 다시 반대쪽으로 기울인다.
const wonder = keyframes({
  '0%, 100%': { transform: 'rotate(0deg)' },
  '12%, 40%': { transform: 'rotate(-13deg)' },
  '46%': { transform: 'rotate(-10deg)' },
  '58%, 86%': { transform: 'rotate(12deg)' },
});
const giggle = keyframes({
  '0%, 100%': { transform: 'rotate(-4deg) translateY(0)' },
  '50%': { transform: 'rotate(4deg) translateY(-4px)' },
});
const peer = keyframes({
  '0%, 100%': { transform: 'rotate(6deg) translateX(-2px)' },
  '50%': { transform: 'rotate(9deg) translateX(3px)' },
});
const doze = keyframes({
  '0%, 100%': { transform: 'rotate(5deg) scale(1.02, 0.96)' },
  '50%': { transform: 'rotate(8deg) scale(1.04, 0.92)' },
});

// 발은 두고 몸만 기울인다.
export const torso = style({
  transformBox: 'view-box',
  transformOrigin: '50% 94%',
});

export const tilt = styleVariants(
  {
    calm: `${breathe} 2.8s ease-in-out infinite`,
    curious: `${wonder} 4.6s ease-in-out infinite`,
    happy: `${giggle} 0.6s ease-in-out infinite`,
    search: `${peer} 1.6s ease-in-out infinite`,
    sleepy: `${doze} 3.6s ease-in-out infinite`,
  },
  (animation) => ({ animation, '@media': still }),
);

const swing = keyframes({
  '0%, 100%': { transform: 'rotate(-7deg)' },
  '50%': { transform: 'rotate(11deg)' },
});
export const tassel = style({
  transformBox: 'fill-box',
  transformOrigin: 'left top',
  animation: `${swing} 1.9s ease-in-out infinite`,
  '@media': still,
});

const blinking = keyframes({
  '0%, 93%, 100%': { transform: 'scaleY(1)' },
  '96%': { transform: 'scaleY(0.08)' },
});
export const blink = style({
  transformBox: 'fill-box',
  transformOrigin: 'center',
  animation: `${blinking} 3.7s linear infinite`,
  '@media': still,
});

// 눈동자는 마우스 쪽을 본다. 값은 Companion이 넣는다.
export const pupil = style({
  transform: 'translate(var(--look-x, 0px), var(--look-y, 0px))',
  transition: 'transform 0.15s ease-out',
  '@media': still,
});
