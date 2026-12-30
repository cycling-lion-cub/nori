import { describe, expect, it } from 'vitest';
import { tileLayout } from '@/features/landing/story';
import { QUESTIONS, SAMPLES, type PickKind } from '@/features/picks/data';
import { ANY, learn, recommend } from '@/features/picks/recommend';
import { EN } from '@/lib/i18n/en';

const places = [
  { id: 'a', tags: ['soup', 'seoul'] },
  { id: 'b', tags: ['soup', 'busan', 'vegetarian'] },
  { id: 'c', tags: ['bbq', 'busan'] },
];
const ids = (list: { place: { id: string } }[]) =>
  list.map(({ place }) => place.id);

describe('추천', () => {
  it('답과 많이 맞는 곳을 먼저 보여 준다', () => {
    expect(ids(recommend(places, { a: 'soup', b: 'busan' }, []))).toEqual([
      'b',
      'a',
      'c',
    ]);
  });

  it('못 먹는 것이 있으면 맞지 않는 곳을 뺀다', () => {
    const answers = { craving: 'bbq', diet: 'vegetarian' };
    expect(ids(recommend(places, answers, ['diet']))).toEqual(['b']);
    const none = { craving: 'bbq', diet: ANY };
    expect(recommend(places, none, ['diet'])).toHaveLength(3);
  });

  it('예전에 고른 것은 순서만 살짝 바꾸고 답을 이기지 못한다', () => {
    const taste = learn(learn({}, ['busan', ANY]), ['busan']);
    expect(taste).toEqual({ busan: 2 });
    expect(ids(recommend(places, {}, [], taste))[0]).toBe('b');
    expect(ids(recommend(places, { a: 'seoul' }, [], { bbq: 99 }))[0]).toBe(
      'a',
    );
  });

  it.each(['food', 'cafe'] as PickKind[])(
    '%s: 어떤 답을 골라도 보여 줄 곳이 있고 문구에 영어가 있다',
    (kind) => {
      const required = QUESTIONS[kind].filter((q) => q.required);
      for (const question of QUESTIONS[kind]) {
        expect(EN[question.ask]).toBeTruthy();
        for (const { tag, label } of question.options) {
          expect(EN[label]).toBeTruthy();
          const found = recommend(
            SAMPLES[kind],
            { [question.id]: tag },
            required.map((q) => q.id),
          );
          expect(found.length).toBeGreaterThanOrEqual(4);
          if (tag !== ANY) expect(found[0]!.matched).toContain(tag);
        }
      }
    },
  );
});

describe('랜딩', () => {
  it('카드가 가운데 글자 자리를 비운다', () => {
    for (const { x, y } of tileLayout(34)) {
      expect(Math.hypot(x, y)).toBeGreaterThan(0.3);
    }
  });
});
