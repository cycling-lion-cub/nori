import type { Likes } from '@/interfaces/likes';
import type { Result } from '@/interfaces/result';
import type { ErrorCode } from '@/lib/api-error';

export type SaveLike = (liked: boolean) => Promise<Result<Likes>>;

type Entry = {
  // API가 마지막으로 알려 준 상태
  saved: Likes;
  // 마지막으로 누른 상태
  wanted: boolean;
  // 화면에 보여 줄 값. 바뀔 때만 새 객체로 만든다.
  shown: Likes;
  saving: Promise<ErrorCode | null> | null;
};

// 저장을 기다리는 동안 보여 줄 값. 내 것만큼만 더하거나 뺀다.
export function expectedLikes(saved: Likes, wanted: boolean): Likes {
  if (saved.isLiked === wanted) return saved;
  return {
    isLiked: wanted,
    likeCount: Math.max(saved.likeCount + (wanted ? 1 : -1), 0),
  };
}

export type LikeStore = ReturnType<typeof createLikeStore>;

// 이 탭에서 누른 좋아요. 목록에서 누른 것이 상세와 마이페이지에도 보이도록 모든 화면이 함께 쓴다.
export function createLikeStore() {
  let entries = new Map<string, Entry>();
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };

  // 한 번에 하나만 보내고, 그동안 또 눌렀으면 마지막으로 누른 상태를 다시 보낸다.
  async function sync(
    entry: Entry,
    save: SaveLike,
    isCurrent: () => boolean,
  ): Promise<ErrorCode | null> {
    let sent: boolean;
    do {
      sent = entry.wanted;
      let result: Result<Likes>;
      try {
        // oxlint-disable-next-line no-await-in-loop -- 앞의 저장이 끝난 뒤에 보내야 순서가 뒤바뀌지 않는다.
        result = await save(sent);
      } catch {
        // 서버에 닿지 못했다.
        result = { ok: false, code: 'UNKNOWN' };
      }
      // 그사이 회원이 바뀌었으면 앞의 회원이 누른 것은 보여 주지도 보내지도 않는다.
      if (!isCurrent()) return null;
      if (!result.ok) {
        entry.wanted = entry.saved.isLiked;
        entry.shown = entry.saved;
        notify();
        return result.code;
      }
      entry.saved = result.data;
      entry.shown =
        entry.wanted === sent
          ? entry.saved
          : expectedLikes(entry.saved, entry.wanted);
      notify();
    } while (entry.wanted !== sent);
    entry.wanted = entry.saved.isLiked;
    return null;
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    // 이 탭에서 누른 적이 없으면 undefined
    get: (key: string): Likes | undefined => entries.get(key)?.shown,

    // 바로 바꿔 보여 주고 저장한다. 저장하지 못하면 되돌리고 까닭을 돌려준다.
    toggle(key: string, initial: Likes, save: SaveLike) {
      const current = entries;
      const entry: Entry = current.get(key) ?? {
        saved: initial,
        wanted: initial.isLiked,
        shown: initial,
        saving: null,
      };
      current.set(key, entry);
      entry.wanted = !entry.wanted;
      entry.shown = expectedLikes(entry.saved, entry.wanted);
      notify();
      entry.saving ??= sync(entry, save, () => entries === current).finally(
        () => {
          entry.saving = null;
        },
      );
      return entry.saving;
    },

    // 회원이 바뀌면 앞의 회원이 누른 것을 모두 잊는다.
    reset() {
      entries = new Map();
      notify();
    },
  };
}
