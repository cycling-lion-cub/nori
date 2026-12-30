// 고른 답으로 장소의 순서를 정하는 계산(시안). 화면과 데이터를 모른다.

export type Candidate = { id: string; tags: string[] };
export type Answers = Record<string, string>;
export type Taste = Record<string, number>;

// 질문을 건너뛰었거나 상관없다고 한 답
export const ANY = 'any';

const ANSWER_WEIGHT = 10;
// 예전에 고른 것은 같은 점수일 때만 앞세울 만큼 가볍게 더한다.
const TASTE_LIMIT = 3;

export function recommend<C extends Candidate>(
  places: C[],
  answers: Answers,
  // 맞지 않으면 아예 빼야 하는 질문(못 먹는 것 등)
  required: string[],
  taste: Taste = {},
): { place: C; matched: string[] }[] {
  const wanted = Object.entries(answers).filter(([, tag]) => tag !== ANY);
  return places
    .filter((place) =>
      wanted.every(
        ([question, tag]) =>
          !required.includes(question) || place.tags.includes(tag),
      ),
    )
    .map((place, order) => {
      const matched = wanted
        .map(([, tag]) => tag)
        .filter((tag) => place.tags.includes(tag));
      const liked = place.tags.reduce((sum, tag) => sum + (taste[tag] ?? 0), 0);
      return {
        place,
        matched,
        order,
        score: matched.length * ANSWER_WEIGHT + Math.min(liked, TASTE_LIMIT),
      };
    })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ place, matched }) => ({ place, matched }));
}

// 고른 답을 취향에 더한다.
export function learn(taste: Taste, tags: string[]): Taste {
  const next = { ...taste };
  for (const tag of tags) if (tag !== ANY) next[tag] = (next[tag] ?? 0) + 1;
  return next;
}
