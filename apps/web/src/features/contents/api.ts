import type {
  ContentCategory,
  ContentDetail,
  ContentPage,
  ContentSummary,
  EventStatus,
  NearbyContent,
} from '@/interfaces/content';
import { toErrorCode } from '@/lib/api-error';
import { graphqlClient } from '@/lib/graphql';
import type { Lang } from '@/lib/i18n/core';
import { toLanguage } from '@/lib/i18n/language';
import { regionByCode } from './format';
import {
  toContentDetail,
  toContentPage,
  toContentSummary,
  toNearbyContent,
} from './mapper';
import {
  AttractionIdsDocument,
  AttractionRegionCountsDocument,
  AttractionsDocument,
  FestivalIdsDocument,
  FestivalRegionCountsDocument,
  FestivalsDocument,
  ItemDetailDocument,
  ItemDocument,
  NearbyPlacesDocument,
  OngoingFestivalSpotsDocument,
} from './queries';

export const PAGE_SIZE = 12;
// API가 한 번에 주는 최대 개수
export const MAX_PAGE_SIZE = 24;

export type ContentsParams = {
  category: ContentCategory;
  lang: Lang;
  q?: string | undefined;
  status?: EventStatus | undefined;
  // 시·도 코드
  regions?: string[] | undefined;
  // 기간(YYYY-MM-DD), 행사만
  from?: string | undefined;
  to?: string | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
};

// API에 맛집이 없다. 기능을 끈 동안(constants/features.ts)에는 여기까지 오지 않는다.
const foodIsNotReady = () => new Error('맛집은 API에 없습니다.');

export async function fetchContents({
  category,
  lang,
  q,
  status,
  regions,
  from,
  to,
  page = 1,
  pageSize = PAGE_SIZE,
}: ContentsParams): Promise<ContentPage> {
  const variables = {
    language: toLanguage(lang),
    search: q || null,
    regions: regions?.length ? regions : null,
    page,
    pageSize,
  };
  if (category === 'EVENT') {
    const { festivals } = await graphqlClient.request(FestivalsDocument, {
      ...variables,
      status: status ?? null,
      from: from || null,
      to: to || null,
    });
    return toContentPage(festivals, lang);
  }
  if (category === 'PLACE') {
    const { attractions } = await graphqlClient.request(
      AttractionsDocument,
      variables,
    );
    return toContentPage(attractions, lang);
  }
  throw foodIsNotReady();
}

// 없는 ID, 숨긴 콘텐츠, 고른 언어로 볼 수 없는 콘텐츠면 null이다. 그 밖의 실패는 그대로 던진다.
async function orNull<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (toErrorCode(error) === 'NOT_FOUND') return null;
    throw error;
  }
}

// 카드와 메타 정보에 쓰는 콘텐츠 하나
export async function fetchContent(
  id: number,
  lang: Lang,
): Promise<ContentSummary | null> {
  const data = await orNull(
    graphqlClient.request(ItemDocument, { id, language: toLanguage(lang) }),
  );
  return data && toContentSummary(data.item, lang);
}

export async function fetchContentDetail(
  id: number,
  lang: Lang,
): Promise<ContentDetail | null> {
  const data = await orNull(
    graphqlClient.request(ItemDetailDocument, {
      id,
      language: toLanguage(lang),
      withOriginal: lang === 'en',
    }),
  );
  return data && toContentDetail(data, lang);
}

// 시·도 코드 → 개수
export async function fetchRegionCounts({
  category,
  lang,
  q,
  status,
  from,
  to,
}: Omit<ContentsParams, 'regions' | 'page' | 'pageSize'>): Promise<
  Map<string, number>
> {
  const variables = { language: toLanguage(lang), search: q || null };
  const toMap = (counts: { code: string; count: number }[]) =>
    new Map(counts.map(({ code, count }) => [code, count]));

  if (category === 'EVENT') {
    const data = await graphqlClient.request(FestivalRegionCountsDocument, {
      ...variables,
      status: status ?? null,
      from: from || null,
      to: to || null,
    });
    return toMap(data.festivalRegionCounts);
  }
  if (category === 'PLACE') {
    const data = await graphqlClient.request(
      AttractionRegionCountsDocument,
      variables,
    );
    return toMap(data.attractionRegionCounts);
  }
  throw foodIsNotReady();
}

export async function fetchNearby(
  itemId: number,
  lang: Lang,
): Promise<NearbyContent[]> {
  const data = await graphqlClient.request(NearbyPlacesDocument, {
    itemId,
    language: toLanguage(lang),
  });
  return data.nearbyPlaces.places.map((place) => toNearbyContent(place, lang));
}

const MAX_SPOT_PAGES = 10;

export type FestivalLocation = {
  id: number;
  title: string;
  regionKo: string;
  latitude: number;
  longitude: number;
};

// 진행 중인 행사의 위치. 한 번에 받을 수 있는 개수가 정해져 있어 나눠 받는다. 좌표가 없는 행사는 뺀다.
export async function fetchOngoingFestivalSpots(
  lang: Lang,
): Promise<FestivalLocation[]> {
  const fetchPage = async (page: number) =>
    (
      await graphqlClient.request(OngoingFestivalSpotsDocument, {
        language: toLanguage(lang),
        page,
        pageSize: MAX_PAGE_SIZE,
      })
    ).festivals;

  const first = await fetchPage(1);
  const restCount = Math.min(first.totalPages, MAX_SPOT_PAGES) - 1;
  const rest = await Promise.all(
    Array.from({ length: Math.max(restCount, 0) }, (_, i) => fetchPage(i + 2)),
  );
  return [first, ...rest].flatMap(({ items }) =>
    items.flatMap(({ id, name, regionCode, latitude, longitude }) =>
      latitude !== null && longitude !== null
        ? [
            {
              id,
              title: name,
              regionKo: (regionCode && regionByCode(regionCode)?.ko) || '',
              latitude,
              longitude,
            },
          ]
        : [],
    ),
  );
}

// sitemap용: 상세 주소가 있는 콘텐츠의 ID 한 쪽
export async function fetchContentIds(
  category: 'EVENT' | 'PLACE',
  page: number,
  lang: Lang,
): Promise<{ ids: number[]; totalPages: number }> {
  const variables = {
    language: toLanguage(lang),
    page,
    pageSize: MAX_PAGE_SIZE,
  };
  const { items, totalPages } =
    category === 'EVENT'
      ? (await graphqlClient.request(FestivalIdsDocument, variables)).festivals
      : (await graphqlClient.request(AttractionIdsDocument, variables))
          .attractions;
  return { ids: items.map(({ id }) => id), totalPages };
}
