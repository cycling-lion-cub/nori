'use server';

import type { ContentCategory, EventStatus } from '@/interfaces/content';
import { getLang } from '@/lib/i18n/server';
import { fetchContents } from './api';
import { toPeriod, toRegionCodes, toSearch } from './filters';

// 맛집은 아직 API에 없어 받지 않는다.
const CATEGORIES: ContentCategory[] = ['EVENT', 'PLACE'];
const STATUSES: EventStatus[] = ['UPCOMING', 'ONGOING', 'ENDED'];
const MAX_PAGE = 100_000;

// "더 보기" 요청. Server Action은 누구나 호출할 수 있으므로 입력값을 다시 검증한다.
export async function loadMoreContents(input: {
  category: string;
  q?: string | undefined;
  status?: string | undefined;
  regions?: string[] | undefined;
  from?: string | undefined;
  to?: string | undefined;
  page: number;
}) {
  const category = CATEGORIES.find((v) => v === input.category);
  if (!category) throw new Error('Invalid category');
  const { page } = input;
  if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
    throw new Error('Invalid page');
  }

  return fetchContents({
    category,
    lang: await getLang(),
    q: toSearch(input.q),
    status: STATUSES.find((v) => v === input.status),
    regions: toRegionCodes(input.regions),
    ...toPeriod(input.from, input.to),
    page,
  });
}
