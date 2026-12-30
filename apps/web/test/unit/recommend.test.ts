import { describe, expect, it } from 'vitest';
import { EMPTY_MEMORY, parseMemory } from '@/features/recommend/memory';
import {
  LINES,
  NEED_REASON,
  NEEDS,
  REGIONS,
  TASTES,
} from '@/features/recommend/questions';
import { recommend } from '@/features/recommend/recommend';
import { SAMPLE_PLACES } from '@/features/recommend/sample-places';
import type { Answers } from '@/features/recommend/types';
import { REGION_OPTIONS } from '@/features/contents/format';
import { EN } from '@/lib/i18n/en';

const ANY: Answers = { region: null, taste: null, needs: [] };
const pick = (answers: Partial<Answers>, memory = EMPTY_MEMORY) =>
  recommend(SAMPLE_PLACES, 'food', { ...ANY, ...answers }, memory);

describe('추천', () => {
  it('고른 지역과 취향에 맞는 곳을 맨 앞에 두고 세 곳만 준다', () => {
    const picks = pick({ region: 'Busan', taste: 'seafood' });
    expect(picks).toHaveLength(3);
    expect(picks[0]).toMatchObject({
      place: { region: 'Busan', taste: 'seafood' },
      tasteMatch: true,
      elsewhere: false,
    });
    expect(picks.every((p) => p.place.kind === 'food')).toBe(true);
  });

  it('꼭 지킬 조건을 어기는 곳은 내지 않는다', () => {
    for (const { value } of NEEDS.food) {
      for (const region of REGIONS) {
        const picks = pick({
          region: region.value,
          taste: 'grill',
          needs: [value],
        });
        expect(picks.length).toBeGreaterThan(0);
        expect(picks.every((p) => p.place.needs.includes(value))).toBe(true);
      }
    }
  });

  it('지역에 모자라면 다른 지역에서 채우고 알린다', () => {
    const picks = pick({ region: 'Jeju', needs: ['noPork'] });
    expect(picks.map((p) => p.elsewhere)).toEqual([false, true, true]);
  });

  it('지역에 고른 취향이 없으면 마지막에 다른 지역의 맞는 곳을 넣는다', () => {
    const picks = recommend(
      SAMPLE_PLACES,
      'cafe',
      { region: 'Busan', taste: 'tea', needs: [] },
      EMPTY_MEMORY,
    );
    expect(picks.map((p) => p.elsewhere)).toEqual([false, false, true]);
    expect(picks[2]?.place.taste).toBe('tea');
  });

  it('좋다고 한 취향은 앞으로, 넘긴 곳은 뒤로 보낸다', () => {
    const noodles = pick(
      { region: 'Seoul' },
      { ...EMPTY_MEMORY, liked: ['f-b3'] },
    );
    expect(noodles[0]).toMatchObject({
      place: { taste: 'noodle' },
      likedBefore: true,
    });
    const without = pick(
      { region: 'Seoul', taste: 'soup' },
      { ...EMPTY_MEMORY, disliked: ['f-s1'] },
    );
    expect(without.map((p) => p.place.id)).not.toContain('f-s1');
    // 모두 넘겼어도 다시 오면 보여 줄 곳이 있다.
    const all = SAMPLE_PLACES.map((place) => place.id);
    expect(pick(ANY, { ...EMPTY_MEMORY, disliked: all })).toHaveLength(3);
  });
});

describe('기억한 취향', () => {
  it('깨졌거나 모르는 값은 버린다', () => {
    expect(parseMemory(null)).toEqual(EMPTY_MEMORY);
    expect(parseMemory('{')).toEqual(EMPTY_MEMORY);
    expect(parseMemory('null')).toEqual(EMPTY_MEMORY);
    expect(
      parseMemory(
        JSON.stringify({
          answers: {
            food: { region: 'Mars', taste: 'soup', needs: ['mild', 1] },
          },
          liked: ['a', 1],
        }),
      ),
    ).toEqual({
      answers: { food: { region: null, taste: 'soup', needs: ['mild'] } },
      liked: ['a'],
      disliked: [],
    });
  });
});

it('상수에 담은 문구에 모두 영어가 있다', () => {
  const labels = [
    ...REGIONS,
    ...Object.values(TASTES).flat(),
    ...Object.values(NEEDS).flat(),
  ].map((option) => option.label);
  const all = [
    ...labels,
    ...REGIONS.map((option) => option.hint),
    ...Object.values(NEED_REASON),
    ...Object.values(LINES).flatMap((lines) => Object.values(lines)),
  ];
  expect(all.filter((text) => !(text in EN))).toEqual([]);
});

it('지역 값은 축제 목록의 주소에서도 쓸 수 있다', () => {
  const keys = REGION_OPTIONS.map((option) => option.key);
  expect(REGIONS.filter((option) => !keys.includes(option.value))).toEqual([]);
});
