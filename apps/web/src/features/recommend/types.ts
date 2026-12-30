import type { Lang } from '@/lib/i18n/core';

export type RecommendKind = 'food' | 'cafe';

// 축제 목록의 ?region= 과 같은 값(features/contents/format.ts의 REGION_OPTIONS)
export type RegionKey = 'Seoul' | 'Busan' | 'Jeonbuk' | 'Jeju';

export type Taste =
  | 'soup'
  | 'grill'
  | 'noodle'
  | 'seafood'
  | 'street'
  | 'greens'
  | 'coffee'
  | 'tea'
  | 'dessert'
  | 'view';

// 꼭 지켜야 하는 조건. 점수로 섞지 않고, 맞지 않는 곳은 뺀다.
export type Need =
  | 'solo'
  | 'mild'
  | 'noPork'
  | 'vegetarian'
  | 'english'
  | 'work'
  | 'vegan'
  | 'late'
  | 'quiet';

export type Place = {
  id: string;
  kind: RecommendKind;
  region: RegionKey;
  taste: Taste;
  needs: Need[];
  name: Record<Lang, string>;
  area: Record<Lang, string>;
  blurb: Record<Lang, string>;
};

// null은 "상관없어요"
export type Answers = {
  region: RegionKey | null;
  taste: Taste | null;
  needs: Need[];
};

export type Memory = {
  answers: Partial<Record<RecommendKind, Answers>>;
  liked: string[];
  disliked: string[];
};
