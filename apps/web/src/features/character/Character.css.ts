import { style } from '@vanilla-extract/css';

export const root = style({
  position: 'relative',
  display: 'block',
  aspectRatio: '120 / 124',
});

// 손과 술이 잘리지 않게 자리보다 크게 그린다. 몸의 크기와 발끝은 평면 그림과 같다.
export const canvas = style({
  position: 'absolute',
  left: '-25%',
  bottom: '-17.4%',
  width: '150%',
  height: 'auto',
  aspectRatio: '1',
  maxWidth: 'none',
  pointerEvents: 'none',
  opacity: 0,
  selectors: { '&[data-ready="true"]': { opacity: 1 } },
});

// 3D가 준비되면 숨긴다.
export const flat = style({
  position: 'absolute',
  inset: 0,
  selectors: { [`${canvas}[data-ready="true"] + &`]: { visibility: 'hidden' } },
});
