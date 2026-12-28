'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Likes } from '@/interfaces/likes';
import type { ErrorCode } from '@/lib/api-error';
import { createLikeStore, type LikeStore, type SaveLike } from './like-store';

// 회원 번호. 비회원이면 null, 아직 모르거나 확인하지 못했으면 undefined
type ViewerId = number | null | undefined;

type LikesContextValue = {
  store: LikeStore;
  viewerId: ViewerId;
  viewer: Promise<ViewerId>;
  // API가 로그인이 풀렸다고 알려 주면 부른다.
  markLoggedOut: () => void;
};

const LikesContext = createContext<LikesContextValue | null>(null);

// 모든 화면을 감싸 이 탭에서 누른 좋아요와 지금 회원을 나눠 준다.
// 회원은 기다리지 않고 받는다(viewer). 기다리면 회원을 확인할 때까지 화면 전체가 늦어진다.
export function LikesProvider({
  viewer,
  children,
}: {
  viewer: Promise<ViewerId>;
  children: ReactNode;
}) {
  const [store] = useState(createLikeStore);
  const [viewerId, setViewerId] = useState<ViewerId>(undefined);
  const lastId = useRef<ViewerId>(undefined);

  // 로그인·로그아웃으로 화면을 다시 받으면 viewer도 새로 온다.
  useEffect(() => {
    let ignored = false;
    void viewer.then((id) => {
      if (ignored || id === undefined) return;
      if (lastId.current !== undefined && lastId.current !== id) store.reset();
      lastId.current = id;
      setViewerId(id);
    });
    return () => {
      ignored = true;
    };
  }, [viewer, store]);

  const markLoggedOut = () => {
    lastId.current = null;
    store.reset();
    setViewerId(null);
  };

  return (
    <LikesContext value={{ store, viewerId, viewer, markLoggedOut }}>
      {children}
    </LikesContext>
  );
}

function useLikesContext(): LikesContextValue {
  const context = useContext(LikesContext);
  if (!context) throw new Error('좋아요는 LikesProvider 안에서만 쓸 수 있다.');
  return context;
}

// 누른 결과. login: 비회원이라 바뀌지 않았다. 그 밖에는 저장하지 못한 까닭, 저장했으면 null
export type PressResult = 'login' | ErrorCode | null;

// key는 무엇에 누른 좋아요인지 구분한다(예: item-126508). initial은 서버에서 받은 값이다.
export function useLike(key: string, initial: Likes, save: SaveLike) {
  const { store, viewerId, viewer, markLoggedOut } = useLikesContext();
  const pressed = useSyncExternalStore(
    store.subscribe,
    () => store.get(key),
    () => undefined,
  );
  const likes = pressed ?? initial;

  const press = async (): Promise<PressResult> => {
    // 화면이 뜨자마자 눌러 아직 모를 때만 기다린다. 확인하지 못했으면 API가 판단하게 보낸다.
    if ((viewerId === undefined ? await viewer : viewerId) === null) {
      return 'login';
    }
    const code = await store.toggle(key, initial, save);
    if (code === 'UNAUTHENTICATED') markLoggedOut();
    return code;
  };

  return {
    // 로그아웃한 직후에는 서버에서 받아 둔 값이 앞의 회원 것일 수 있다.
    isLiked: viewerId !== null && likes.isLiked,
    likeCount: likes.likeCount,
    press,
  };
}

// 여러 아이템이 지금 눌려 있는지 한 번에 볼 때. 이 탭에서 누른 것을 먼저 본다.
export function useIsLiked() {
  const { store } = useLikesContext();
  return (key: string, initial: Likes) => (store.get(key) ?? initial).isLiked;
}

export const itemLikeKey = (id: number) => `item-${id}`;
export const commentLikeKey = (id: number) => `comment-${id}`;
