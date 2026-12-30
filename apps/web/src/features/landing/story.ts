// 랜딩의 스크롤 이야기에서 시점과 자리를 정하는 계산

export const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
export const mix = (from: number, to: number, t: number) =>
  from + (to - from) * t;
// 전체 진행 p에서 from~to 구간이 얼마나 지났는지
export const phase = (p: number, from: number, to: number) => {
  const t = clamp01((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

// 장면이 바뀌는 때. 전체 스크롤에 대한 비율이다.
export const BEATS = {
  titleOut: [0.1, 0.18],
  tilesIn: [0.12, 0.34],
  tiredIn: [0.2, 0.3],
  tiredOut: [0.42, 0.48],
  center: [0.38, 0.5],
  collect: [0.48, 0.7],
  collectIn: [0.5, 0.58],
  collectOut: [0.69, 0.74],
  picksIn: [0.74, 0.88],
  finalIn: [0.76, 0.86],
} as const;

export type Tile = { x: number; y: number; turn: number; delay: number };

// 카드가 흩어질 자리. 가운데 글자 자리는 비운다. 단위는 화면 크기의 비율이고 가운데가 0이다.
// 매번 같은 자리가 나와야 서버와 브라우저의 화면이 같다.
export function tileLayout(count: number): Tile[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const ring = 0.31 + 0.23 * Math.sqrt((i + 0.5) / count);
    const angle = i * golden;
    // 서버와 브라우저의 소수 끝자리가 달라지지 않게 자른다.
    const round = (n: number) => Math.round(n * 1000) / 1000;
    return {
      x: round(Math.cos(angle) * ring),
      y: round(Math.sin(angle) * ring * 0.98),
      turn: Math.round(((i * 47) % 37) - 18),
      delay: round(((i * 7) % count) / count),
    };
  });
}
