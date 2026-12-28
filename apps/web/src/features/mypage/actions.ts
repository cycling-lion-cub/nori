'use server';

import { fetchContent } from '@/features/contents/api';
import type { ContentSummary } from '@/interfaces/content';
import { isLang, type Lang } from '@/lib/i18n/core';

const MAX_SAVED = 24;

// 브라우저에 저장된 ID로 카드에 보여 줄 콘텐츠를 가져온다.
// 사라졌거나 고른 언어로 볼 수 없는 콘텐츠는 빠진다. 하나도 못 불러왔으면 실패로 알린다.
export async function fetchSavedContents(
  ids: number[],
  lang: Lang,
): Promise<ContentSummary[]> {
  if (!isLang(lang)) throw new Error('Invalid language');
  const valid = ids
    .filter((id) => Number.isInteger(id) && id > 0 && id <= 2_147_483_647)
    .slice(-MAX_SAVED)
    .reverse(); // 최근에 저장한 것부터
  const results = await Promise.allSettled(
    valid.map((id) => fetchContent(id, lang)),
  );
  if (results.length > 0 && results.every((r) => r.status === 'rejected')) {
    throw new Error('저장한 콘텐츠를 불러오지 못했습니다.');
  }
  return results.flatMap((r) =>
    r.status === 'fulfilled' && r.value ? [r.value] : [],
  );
}
