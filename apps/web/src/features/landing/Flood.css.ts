import { style } from '@vanilla-extract/css';
import { during, ramp, STILL, WIDE } from './progress';
import { INK, LAMP } from './shared.css';

export const scene = style({
  height: '480svh',
  '@media': { [STILL]: { height: 'auto' } },
});

// 앞 구역의 등불 색에서 흰색으로 밝아진다.
export const stage = style({
  color: INK,
  background: LAMP,
  selectors: {
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      background: '#ffffff',
      opacity: ramp(0.45, 0.75),
      '@media': { [STILL]: { display: 'none' } },
    },
  },
  '@media': {
    [STILL]: { background: '#ffffff', height: 'auto', padding: '96px 0' },
  },
});

export const space = style({
  position: 'absolute',
  inset: 0,
  perspective: 1100,
  '@media': { [STILL]: { display: 'none' } },
});

const came = 'clamp(0, (var(--p) - var(--in)) / 0.2, 1)';
const gone = 'clamp(0, (var(--p) - var(--out)) / 0.13, 1)';
const stay = `(1 - ${gone} * ${gone})`;

// 멀리서 날아와 자리를 채웠다가, 가운데 아래의 노리에게 빨려 들어간다.
const flying = style({
  vars: { '--wide': '1vw' },
  position: 'absolute',
  left: '50%',
  top: '50%',
  whiteSpace: 'nowrap',
  opacity: `calc(${came} * (1 - ${gone} * ${gone} * ${gone}))`,
  transform: [
    'translate(-50%, -50%)',
    `translate3d(calc(var(--x) * var(--wide) * ${stay}), calc((var(--y) + 12 - 26 * var(--p)) * 1svh * ${stay} + 26svh * (1 - ${stay})), calc(-2600px * (1 - ${came})))`,
    `rotate(calc(var(--tilt) * 1deg + 200deg * (1 - ${stay})))`,
    `scale(calc(0.08 + 0.92 * ${stay}))`,
  ].join(' '),
  willChange: 'transform',
  // 넓은 화면에서는 가운데 문장을 피해 좌우로 더 벌린다.
  '@media': { [WIDE]: { vars: { '--wide': '1.14vw' } } },
});

const word = style([
  flying,
  {
    padding: '12px 20px',
    borderRadius: 999,
    background: '#ffffff',
    boxShadow: '0 10px 30px rgba(120, 70, 10, 0.16)',
    fontSize: 16,
    fontWeight: 600,
    '@media': { [WIDE]: { padding: '16px 28px', fontSize: 24 } },
  },
]);

const photo = style([
  flying,
  {
    width: 150,
    padding: 8,
    borderRadius: 16,
    background: '#ffffff',
    boxShadow: '0 16px 40px rgba(120, 70, 10, 0.22)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 14,
    fontWeight: 700,
    '@media': { [WIDE]: { width: 230, padding: 10, fontSize: 16 } },
  },
]);

const tile = style([
  flying,
  {
    width: 76,
    height: 76,
    padding: 14,
    borderRadius: 22,
    boxShadow: '0 16px 36px rgba(120, 70, 10, 0.2)',
    '@media': {
      [WIDE]: { width: 124, height: 124, padding: 22, borderRadius: 34 },
    },
  },
]);

export const piece = { word, photo, tile };

export const piecePhoto = style({
  width: '100%',
  aspectRatio: '4 / 3',
  marginBottom: 8,
  borderRadius: 10,
  objectFit: 'cover',
});

const line = style({
  position: 'absolute',
  left: '50%',
  top: '50%',
  width: 'min(88vw, 1000px)',
  textAlign: 'center',
  // 뒤로 지나가는 조각과 겹쳐도 읽히게 글자 뒤를 배경색으로 번지게 채운다.
  selectors: {
    '&::before': {
      content: '""',
      position: 'absolute',
      zIndex: -1,
      inset: '-70px -9vw',
      background: `radial-gradient(closest-side, ${LAMP} 62%, transparent)`,
      '@media': { [STILL]: { display: 'none' } },
    },
  },
  '@media': {
    [STILL]: {
      position: 'static',
      margin: '0 auto 24px',
    },
  },
});

export const first = style([
  line,
  {
    // 앞 장면이 끝나고 빈 화면이 남지 않게 구역과 함께 올라온다.
    opacity: `calc(1 - ${ramp(0.2, 0.25)})`,
    transform: `translate(-50%, calc(-50% - 40px * ${ramp(0.2, 0.25)}))`,
    '@media': { [STILL]: { opacity: 1, transform: 'none' } },
  },
]);

export const second = style([
  line,
  {
    opacity: during(0.24, 0.29, 0.44, 0.49),
    transform: `translate(-50%, calc(-50% + 40px * (1 - ${ramp(0.24, 0.3)})))`,
    '@media': { [STILL]: { opacity: 1, transform: 'none' } },
  },
]);

export const result = style({
  position: 'absolute',
  inset: '88px 0 0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '0 24px',
  textAlign: 'center',
  // 다 거둔 뒤(Scene의 data-late)에만 링크에 닿을 수 있다.
  visibility: 'hidden',
  selectors: { '[data-late] &': { visibility: 'visible' } },
  '@media': {
    [STILL]: { position: 'static', visibility: 'visible' },
  },
});

export const title = style({
  opacity: ramp(0.74, 0.8),
  transform: `translateY(calc(30px * (1 - ${ramp(0.74, 0.82)})))`,
  '@media': {
    [WIDE]: { fontSize: 'clamp(40px, 4.6vw, 76px)' },
    [STILL]: { opacity: 1, transform: 'none' },
  },
});

export const picks = style({
  display: 'flex',
  justifyContent: 'center',
  gap: 10,
  // 낮은 화면에서는 아래의 캐릭터를 가리지 않게 줄인다.
  width: 'min(100%, 900px, 105svh)',
  margin: '5svh 0 0',
  padding: 0,
  listStyle: 'none',
  '@media': { [WIDE]: { gap: 24 } },
});

const dealt = ramp(0.75, 0.92);

// 노리가 있는 아래 가운데에서 부채처럼 펼쳐진다.
export const pick = style({
  flex: '1 1 0',
  minWidth: 0,
  maxWidth: 270,
  opacity: ramp(0.75, 0.79),
  transform: `translate(calc(var(--i) * -100% * (1 - ${dealt})), calc(34svh * (1 - ${dealt}) + var(--i) * var(--i) * 14px)) rotate(calc(var(--i) * (4deg + 26deg * (1 - ${dealt})))) scale(calc(0.3 + 0.7 * ${dealt}))`,
  '@media': { [STILL]: { opacity: 1, transform: 'none' } },
});

export const pickLink = style({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  padding: 8,
  borderRadius: 18,
  background: '#ffffff',
  boxShadow: '0 14px 44px rgba(26, 29, 35, 0.16)',
  textAlign: 'left',
  transition: 'transform 0.2s ease',
  selectors: { '&:hover': { transform: 'translateY(-6px)' } },
  '@media': { [WIDE]: { padding: 12, borderRadius: 24 } },
});

export const pickPhoto = style({
  width: '100%',
  aspectRatio: '1',
  borderRadius: 12,
  objectFit: 'cover',
});

export const pickArt = style({
  display: 'block',
  aspectRatio: '1',
  padding: '12%',
  borderRadius: 12,
  background: '#fde3df',
  selectors: { '&[data-category="PLACE"]': { background: '#dfeafb' } },
});

export const pickKind = style({
  margin: '12px 4px 2px',
  fontSize: 14,
  color: '#596273',
});

export const pickTitle = style({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  margin: '0 4px 6px',
  fontSize: 15,
  lineHeight: 1.35,
  wordBreak: 'keep-all',
  overflowWrap: 'anywhere',
  '@media': { [WIDE]: { fontSize: 19 } },
});

// 조각을 삼키는 동안 통통하게 부풀었다가 돌아온다.
export const mascot = style({
  position: 'absolute',
  left: '50%',
  bottom: '4svh',
  width: 'clamp(110px, 19svh, 190px)',
  transformOrigin: '50% 100%',
  opacity: ramp(0.4, 0.44),
  transform: `translate(-50%, calc(30svh * (1 - ${ramp(0.4, 0.48)}))) scale(calc(1 + 0.45 * ${ramp(0.52, 0.66)} - 0.45 * ${ramp(0.7, 0.75)}))`,
  '@media': {
    [STILL]: {
      position: 'static',
      margin: '32px auto 0',
      opacity: 1,
      transform: 'none',
    },
  },
});
