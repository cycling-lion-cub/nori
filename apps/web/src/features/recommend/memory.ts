import { NEEDS, REGIONS, TASTES } from './questions';
import type { Answers, Memory, RecommendKind } from './types';

// 고른 것은 이 브라우저(localStorage)에만 둔다. 서버로 보내지 않는다.
const KEY = 'nori:recommend';
const MAX_IDS = 50;

export const EMPTY_MEMORY: Memory = { answers: {}, liked: [], disliked: [] };

const parseIds = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((id) => typeof id === 'string').slice(-MAX_IDS)
    : [];

function parseAnswers(kind: RecommendKind, value: unknown): Answers | null {
  if (typeof value !== 'object' || value === null) return null;
  const { region, taste, needs } = value as Record<string, unknown>;
  return {
    region: REGIONS.find((option) => option.value === region)?.value ?? null,
    taste: TASTES[kind].find((option) => option.value === taste)?.value ?? null,
    needs: NEEDS[kind]
      .map((option) => option.value)
      .filter((need) => Array.isArray(needs) && needs.includes(need)),
  };
}

// 저장된 값은 사용자가 고칠 수 있고 예전 모양일 수 있다. 아는 값만 남긴다.
export function parseMemory(raw: string | null): Memory {
  if (!raw) return EMPTY_MEMORY;
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null;
    const saved = (value?.answers ?? {}) as Record<string, unknown>;
    const food = parseAnswers('food', saved.food);
    const cafe = parseAnswers('cafe', saved.cafe);
    return {
      answers: { ...(food && { food }), ...(cafe && { cafe }) },
      liked: parseIds(value?.liked),
      disliked: parseIds(value?.disliked),
    };
  } catch {
    return EMPTY_MEMORY;
  }
}

// 저장이 막힌 브라우저에서는 조용히 넘어간다. 이번 방문의 추천에는 지장이 없다.
export function readMemory(): Memory {
  try {
    return parseMemory(localStorage.getItem(KEY));
  } catch {
    return EMPTY_MEMORY;
  }
}

export function writeMemory(memory: Memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // 위와 같다.
  }
}

export function clearMemory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 위와 같다.
  }
}
