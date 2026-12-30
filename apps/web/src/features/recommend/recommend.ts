import type { Answers, Memory, Need, Place, RecommendKind } from './types';

export const PICK_COUNT = 3;

export type Recommendation = {
  place: Place;
  // 고른 지역 밖에서 채운 곳
  elsewhere: boolean;
  tasteMatch: boolean;
  // 고른 조건 가운데 이곳이 지키는 것(지키지 않는 곳은 나오지 않으므로 고른 조건 전부다)
  needs: Need[];
  // 예전에 좋다고 한 곳과 같은 취향
  likedBefore: boolean;
};

const TASTE = 4;
const LIKED = 2;
const DISLIKED = -1;
// 넘긴 곳은 뒤로 미루기만 한다. 아주 빼면 여러 번 온 사람에게 보여 줄 곳이 없어진다.
const PASSED = -5;

// 고른 답과 이전에 고른 것으로 몇 곳만 뽑는다.
// - needs는 꼭 지킨다. 맞지 않으면 뺀다(알레르기나 종교처럼 어기면 안 되는 것이 있다).
// - 지역을 먼저 채우고, 모자라면 다른 지역에서 채우며 elsewhere로 알린다.
// - 지역에 고른 취향이 하나도 없으면 마지막 한 곳은 취향이 맞는 다른 지역에서 고른다.
// - 점수가 같으면 목록의 순서를 따른다. 같은 답에는 늘 같은 결과가 나온다.
export function recommend(
  places: Place[],
  kind: RecommendKind,
  answers: Answers,
  memory: Pick<Memory, 'liked' | 'disliked'>,
  {
    exclude = [],
    count = PICK_COUNT,
  }: { exclude?: string[]; count?: number } = {},
): Recommendation[] {
  const tastesOf = (ids: string[]) =>
    new Set(places.filter((p) => ids.includes(p.id)).map((p) => p.taste));
  const liked = tastesOf(memory.liked);
  const disliked = tastesOf(memory.disliked);

  const picks = places
    .filter(
      (place) =>
        place.kind === kind &&
        !exclude.includes(place.id) &&
        answers.needs.every((need) => place.needs.includes(need)),
    )
    .map((place) => {
      const tasteMatch = place.taste === answers.taste;
      const likedBefore = liked.has(place.taste);
      return {
        pick: {
          place,
          elsewhere: answers.region !== null && place.region !== answers.region,
          tasteMatch,
          needs: answers.needs,
          likedBefore,
        },
        score:
          (tasteMatch ? TASTE : 0) +
          (likedBefore ? LIKED : 0) +
          (memory.disliked.includes(place.id) ? PASSED : 0) +
          (!likedBefore && disliked.has(place.taste) ? DISLIKED : 0),
      };
    });

  const sorted = picks.toSorted(
    (a, b) =>
      Number(a.pick.elsewhere) - Number(b.pick.elsewhere) || b.score - a.score,
  );
  const top = sorted.slice(0, count);
  // 그 지역에 고른 취향이 없으면, 마지막 자리는 취향이 맞는 다른 지역에 준다. 넘긴 곳은 다시 꺼내지 않는다.
  if (count > 1 && !top.some(({ pick }) => pick.tasteMatch)) {
    const match = sorted.find(
      ({ pick }) => pick.tasteMatch && !memory.disliked.includes(pick.place.id),
    );
    if (match) top[top.length - 1] = match;
  }
  return top.map(({ pick }) => pick);
}
