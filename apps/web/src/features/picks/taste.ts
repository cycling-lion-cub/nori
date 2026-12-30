import type { PickKind } from './data';
import type { Answers, Taste } from './recommend';

// 고른 것을 이 브라우저에만 기억한다. 서버로 보내지 않는다.
type Memory = { taste: Taste; last: Answers | null };
const EMPTY: Memory = { taste: {}, last: null };
const keyOf = (kind: PickKind) => `nori_picks_${kind}`;

export function readMemory(kind: PickKind): Memory {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(keyOf(kind)) ?? 'null',
    );
    if (!saved || typeof saved !== 'object') return EMPTY;
    const { taste, last } = saved as Partial<Memory>;
    return { taste: taste ?? {}, last: last ?? null };
  } catch {
    return EMPTY;
  }
}

export function saveMemory(kind: PickKind, memory: Memory) {
  try {
    localStorage.setItem(keyOf(kind), JSON.stringify(memory));
  } catch {
    // 기억하지 못해도 이번 추천은 그대로 보여 준다.
  }
}
