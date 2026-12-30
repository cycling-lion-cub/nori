import type { GlyphName } from '@/components/Glyph';
import { ANY, type Candidate } from './recommend';

// 시안용 샘플. 모두 지어낸 곳이고 실제 가게가 아니다. 음식점·카페 API가 생기면 이 파일을 바꾼다.

export type PickKind = 'food' | 'cafe';
export const isPickKind = (value: string): value is PickKind =>
  value === 'food' || value === 'cafe';

type Option = { tag: string; label: string; glyph?: GlyphName };
export type Question = {
  id: string;
  ask: string;
  required?: boolean;
  options: Option[];
};
export type SamplePlace = Candidate & {
  ko: string;
  en: string;
  noteKo: string;
  noteEn: string;
  glyph: GlyphName;
};

const AREA: Question = {
  id: 'area',
  ask: '어디로 가세요?',
  options: [
    { tag: 'seoul', label: '서울' },
    { tag: 'busan', label: '부산' },
    { tag: 'jeonju', label: '전주' },
    { tag: 'jeju', label: '제주' },
    { tag: ANY, label: '어디든 좋아요' },
  ],
};

export const QUESTIONS: Record<PickKind, Question[]> = {
  food: [
    {
      id: 'craving',
      ask: '지금 뭐가 끌리세요?',
      options: [
        { tag: 'soup', label: '따끈한 국물', glyph: 'bowl' },
        { tag: 'bbq', label: '지글지글 구이', glyph: 'grill' },
        { tag: 'street', label: '길거리 음식', glyph: 'skewer' },
        { tag: 'light', label: '가볍고 담백한 것', glyph: 'greens' },
      ],
    },
    {
      id: 'diet',
      ask: '못 드시는 게 있나요?',
      required: true,
      options: [
        { tag: ANY, label: '다 잘 먹어요' },
        { tag: 'vegetarian', label: '채식만 해요' },
        { tag: 'porkFree', label: '돼지고기는 빼 주세요' },
      ],
    },
    AREA,
  ],
  cafe: [
    {
      id: 'time',
      ask: '어떤 시간을 보내고 싶으세요?',
      options: [
        { tag: 'view', label: '풍경 보며 쉬기', glyph: 'wave' },
        { tag: 'dessert', label: '디저트 먹기', glyph: 'cake' },
        { tag: 'hanok', label: '한옥에서 느긋하게', glyph: 'hanok' },
        { tag: 'work', label: '조용히 일하기', glyph: 'cup' },
      ],
    },
    {
      id: 'drink',
      ask: '뭐 드실래요?',
      options: [
        { tag: 'coffee', label: '커피' },
        { tag: 'tea', label: '전통차' },
        { tag: 'sweet', label: '달콤한 음료' },
        { tag: ANY, label: '아무거나 좋아요' },
      ],
    },
    AREA,
  ],
};

const place = (
  id: string,
  glyph: GlyphName,
  ko: string,
  en: string,
  noteKo: string,
  noteEn: string,
  tags: string,
): SamplePlace => ({
  id,
  glyph,
  ko,
  en,
  noteKo,
  noteEn,
  tags: tags.split(' '),
});

export const SAMPLES: Record<PickKind, SamplePlace[]> = {
  food: [
    place(
      'f1',
      'bowl',
      '골목 손칼국수',
      'Alley Knife-cut Noodles',
      '바지락 국물에 직접 민 면',
      'Hand-cut noodles in clam broth',
      'soup seoul porkFree',
    ),
    place(
      'f2',
      'grill',
      '연탄 돼지갈비',
      'Charcoal Pork Ribs',
      '달큰한 양념을 연탄불에',
      'Sweet-glazed ribs over briquettes',
      'bbq seoul',
    ),
    place(
      'f3',
      'greens',
      '산나물 비빔밥상',
      'Mountain Herb Bibimbap',
      '제철 나물 열두 가지',
      'Twelve seasonal greens over rice',
      'light vegetarian porkFree jeonju',
    ),
    place(
      'f4',
      'skewer',
      '시장 떡볶이와 튀김',
      'Market Tteokbokki & Fritters',
      '매콤한 떡과 바삭한 튀김',
      'Spicy rice cakes, crisp fritters',
      'street seoul porkFree',
    ),
    place(
      'f5',
      'bowl',
      '항구 돼지국밥',
      'Harbor Pork Rice Soup',
      '뽀얀 국물에 밥 한 그릇',
      'Milky broth with rice',
      'soup busan',
    ),
    place(
      'f6',
      'skewer',
      '씨앗호떡 포차',
      'Seed Hotteok Cart',
      '견과를 가득 채운 호떡',
      'Sweet pancakes packed with seeds',
      'street vegetarian porkFree busan',
    ),
    place(
      'f7',
      'grill',
      '바닷가 조개구이',
      'Seaside Shellfish Grill',
      '파도 소리 들으며 굽는 조개',
      'Grill your own by the waves',
      'bbq busan porkFree',
    ),
    place(
      'f8',
      'bowl',
      '콩나물국밥집',
      'Bean Sprout Soup House',
      '시원하게 속을 풀어 주는 국물',
      'A clear, soothing morning soup',
      'soup jeonju porkFree',
    ),
    place(
      'f9',
      'greens',
      '두부 한 모 밥상',
      'Tofu Table',
      '아침마다 만드는 순두부',
      'Soft tofu made each morning',
      'light soup vegetarian porkFree seoul',
    ),
    place(
      'f10',
      'grill',
      '돌담 흑돼지구이',
      'Stone Wall Black Pork',
      '두툼한 제주 흑돼지',
      'Thick-cut Jeju black pork',
      'bbq jeju',
    ),
    place(
      'f11',
      'greens',
      '메밀국수와 전',
      'Buckwheat Noodles & Jeon',
      '담백한 메밀에 채소전',
      'Mild buckwheat with veggie pancakes',
      'light vegetarian porkFree jeju',
    ),
    place(
      'f12',
      'bowl',
      '고기국수 한 그릇',
      'Jeju Meat Noodles',
      '진한 국물에 도톰한 면',
      'Rich broth, thick noodles',
      'soup jeju',
    ),
    place(
      'f13',
      'grill',
      '버섯 숯불구이',
      'Charcoal Mushroom Grill',
      '향 좋은 버섯을 숯불에',
      'Fragrant mushrooms over charcoal',
      'bbq vegetarian porkFree seoul',
    ),
  ],
  cafe: [
    place(
      'c1',
      'wave',
      '바다 끝 테라스',
      'Edge of the Sea Terrace',
      '창이 전부 바다',
      'Wall-to-wall ocean views',
      'view coffee busan',
    ),
    place(
      'c2',
      'hanok',
      '기와 아래 찻집',
      'Under the Tiles Teahouse',
      '마당을 보며 마시는 대추차',
      'Jujube tea facing the courtyard',
      'hanok tea jeonju',
    ),
    place(
      'c3',
      'cake',
      '쑥 케이크 가게',
      'Mugwort Cake Shop',
      '쌉싸름한 쑥에 크림',
      'Earthy mugwort with cream',
      'dessert tea seoul',
    ),
    place(
      'c4',
      'cup',
      '조용한 이층',
      'The Quiet Second Floor',
      '넓은 책상과 콘센트',
      'Big desks, plenty of outlets',
      'work coffee seoul',
    ),
    place(
      'c5',
      'wave',
      '오름 보이는 창가',
      'Window on the Oreum',
      '초록 언덕과 귤 주스',
      'Green hills and tangerine juice',
      'view sweet jeju',
    ),
    place(
      'c6',
      'hanok',
      '골목 한옥 커피',
      'Alley Hanok Coffee',
      '서까래 아래 드립 커피',
      'Pour-over under wooden beams',
      'hanok coffee seoul',
    ),
    place(
      'c7',
      'cake',
      '인절미 빙수집',
      'Injeolmi Bingsu House',
      '고소한 콩가루 빙수',
      'Shaved ice with roasted soybean',
      'dessert sweet busan',
    ),
    place(
      'c8',
      'tea',
      '산자락 다실',
      'Foothill Tearoom',
      '직접 덖은 녹차',
      'House-roasted green tea',
      'view tea jeju',
    ),
    place(
      'c9',
      'cup',
      '책 많은 커피집',
      'Coffee & Many Books',
      '말소리보다 책장 소리',
      'More page-turning than talking',
      'work coffee busan',
    ),
    place(
      'c10',
      'cake',
      '초코파이 굽는 집',
      'Choco Pie Bakery',
      '갓 구운 수제 초코파이',
      'Choco pies fresh from the oven',
      'dessert sweet jeonju',
    ),
    place(
      'c11',
      'hanok',
      '돌담 옆 한옥 찻집',
      'Stone Wall Hanok Tea',
      '바람 부는 마루',
      'A breezy wooden porch',
      'hanok tea jeju',
    ),
    place(
      'c12',
      'cup',
      '전주 작업실',
      'Jeonju Workroom',
      '하루 종일 앉아도 좋은 곳',
      'Stay all day if you like',
      'work sweet jeonju',
    ),
  ],
};
