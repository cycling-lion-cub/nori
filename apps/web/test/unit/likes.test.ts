import { describe, expect, it, vi } from 'vitest';
import { createLikeStore, expectedLikes } from '@/features/likes/like-store';
import type { Likes } from '@/interfaces/likes';
import type { Result } from '@/interfaces/result';

const off: Likes = { isLiked: false, likeCount: 4 };
const on: Likes = { isLiked: true, likeCount: 5 };

// 응답을 원하는 때에 돌려주는 가짜 API
function fakeSave() {
  const calls: {
    liked: boolean;
    reply: (result: Result<Likes>) => void;
    fail: () => void;
  }[] = [];
  const save = (liked: boolean) =>
    new Promise<Result<Likes>>((resolve, reject) => {
      calls.push({ liked, reply: resolve, fail: () => reject(new Error()) });
    });
  return { calls, save };
}

describe('기다리는 동안 보여 줄 값', () => {
  it('내 것만 더하거나 뺀다', () => {
    expect(expectedLikes(off, true)).toEqual(on);
    expect(expectedLikes(on, false)).toEqual(off);
    expect(expectedLikes(on, true)).toEqual(on);
  });

  it('0보다 작아지지 않는다', () => {
    expect(expectedLikes({ isLiked: true, likeCount: 0 }, false)).toEqual({
      isLiked: false,
      likeCount: 0,
    });
  });
});

describe('좋아요 누르기', () => {
  it('바로 바뀌고, 저장하면 API가 센 수로 맞춘다', async () => {
    const store = createLikeStore();
    const { calls, save } = fakeSave();
    const done = store.toggle('item-1', off, save);
    expect(store.get('item-1')).toEqual(on);
    calls[0]!.reply({ ok: true, data: { isLiked: true, likeCount: 9 } });
    await expect(done).resolves.toBeNull();
    expect(store.get('item-1')).toEqual({ isLiked: true, likeCount: 9 });
  });

  it('저장하지 못하면 되돌리고 까닭을 돌려준다', async () => {
    const store = createLikeStore();
    const { calls, save } = fakeSave();
    const done = store.toggle('item-1', off, save);
    calls[0]!.reply({ ok: false, code: 'NOT_FOUND' });
    await expect(done).resolves.toBe('NOT_FOUND');
    expect(store.get('item-1')).toEqual(off);
  });

  it('서버에 닿지 못해도 되돌린다', async () => {
    const store = createLikeStore();
    const { calls, save } = fakeSave();
    const done = store.toggle('item-1', on, save);
    expect(store.get('item-1')).toEqual(off);
    calls[0]!.fail();
    await expect(done).resolves.toBe('UNKNOWN');
    expect(store.get('item-1')).toEqual(on);
  });

  it('세 번 빠르게 누르면 마지막 상태와 같고 겹쳐 보내지 않는다', async () => {
    const store = createLikeStore();
    const { calls, save } = fakeSave();
    const done = store.toggle('item-1', off, save);
    void store.toggle('item-1', off, save);
    void store.toggle('item-1', off, save);
    expect(store.get('item-1')).toEqual(on);
    expect(calls).toHaveLength(1);
    calls[0]!.reply({ ok: true, data: on });
    await done;
    expect(calls).toHaveLength(1);
    expect(store.get('item-1')).toEqual(on);
  });

  it('두 번 누르면 마지막 상태를 이어서 보낸다', async () => {
    const store = createLikeStore();
    const { calls, save } = fakeSave();
    const done = store.toggle('item-1', off, save);
    void store.toggle('item-1', off, save);
    calls[0]!.reply({ ok: true, data: on });
    await vi.waitFor(() => expect(calls).toHaveLength(2));
    expect(calls.map(({ liked }) => liked)).toEqual([true, false]);
    expect(store.get('item-1')).toEqual(off);
    calls[1]!.reply({ ok: true, data: off });
    await done;
    expect(store.get('item-1')).toEqual(off);
  });

  it('회원이 바뀌면 앞의 회원이 누른 것과 늦게 온 응답을 잊는다', async () => {
    const store = createLikeStore();
    const { calls, save } = fakeSave();
    const done = store.toggle('item-1', off, save);
    store.reset();
    expect(store.get('item-1')).toBeUndefined();
    calls[0]!.reply({ ok: false, code: 'UNAUTHENTICATED' });
    await expect(done).resolves.toBeNull();
    expect(store.get('item-1')).toBeUndefined();
  });

  it('아이템과 댓글은 번호가 같아도 따로 센다', () => {
    const store = createLikeStore();
    void store.toggle('item-1', off, fakeSave().save);
    expect(store.get('comment-1')).toBeUndefined();
  });
});
