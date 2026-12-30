import type { Need, RecommendKind, RegionKey, Taste } from './types';

// 문구는 한국어 원문이다. 그릴 때 t()로 감싼다(영어는 lib/i18n/en.ts의 "추천" 묶음).
export type Option<Value extends string> = {
  value: Value;
  label: string;
};

// 지명을 모르는 사람도 고를 수 있게 어떤 곳인지 함께 적는다.
export const REGIONS: (Option<RegionKey> & { hint: string })[] = [
  { value: 'Seoul', label: '서울', hint: '궁궐과 골목' },
  { value: 'Busan', label: '부산', hint: '바다와 시장' },
  { value: 'Jeonbuk', label: '전주·전북', hint: '한옥마을' },
  { value: 'Jeju', label: '제주', hint: '섬과 귤밭' },
];

export const TASTES: Record<RecommendKind, Option<Taste>[]> = {
  food: [
    { value: 'soup', label: '따끈한 국물' },
    { value: 'grill', label: '지글지글 구이' },
    { value: 'noodle', label: '후루룩 면' },
    { value: 'seafood', label: '싱싱한 해산물' },
    { value: 'street', label: '시장 간식' },
    { value: 'greens', label: '채소 가득' },
  ],
  cafe: [
    { value: 'coffee', label: '맛있는 커피' },
    { value: 'tea', label: '한옥과 전통차' },
    { value: 'dessert', label: '달콤한 디저트' },
    { value: 'view', label: '창밖 풍경' },
  ],
};

export const NEEDS: Record<RecommendKind, Option<Need>[]> = {
  food: [
    { value: 'solo', label: '혼자 가요' },
    { value: 'mild', label: '안 매워야 해요' },
    { value: 'noPork', label: '돼지고기는 빼 주세요' },
    { value: 'vegetarian', label: '채식이에요' },
    { value: 'english', label: '영어 메뉴가 필요해요' },
  ],
  cafe: [
    { value: 'work', label: '노트북을 쓸 거예요' },
    { value: 'quiet', label: '조용하면 좋겠어요' },
    { value: 'vegan', label: '비건 메뉴가 필요해요' },
    { value: 'late', label: '밤늦게 갈 거예요' },
    { value: 'english', label: '영어 메뉴가 필요해요' },
  ],
};

// 추천 까닭으로 보여 줄 짧은 말
export const NEED_REASON: Record<Need, string> = {
  solo: '혼자 먹기 편해요',
  mild: '맵지 않아요',
  noPork: '돼지고기를 안 써요',
  vegetarian: '채식 메뉴가 있어요',
  english: '영어 메뉴가 있어요',
  work: '노트북 쓰기 좋아요',
  vegan: '비건 메뉴가 있어요',
  late: '밤늦게까지 열어요',
  quiet: '조용해요',
};

export const LINES: Record<
  RecommendKind,
  { hello: string; region: string; taste: string; needs: string }
> = {
  food: {
    hello: '원하는 음식점을 찾아 드릴게요!',
    region: '어디에서 먹을까요?',
    taste: '지금 뭐가 제일 당겨요?',
    needs: '꼭 지켜야 할 게 있나요?',
  },
  cafe: {
    hello: '원하는 카페를 찾아 드릴게요!',
    region: '어디에서 쉬어 갈까요?',
    taste: '어떤 시간을 보내고 싶어요?',
    needs: '이것만은 꼭! 하는 게 있나요?',
  },
};
