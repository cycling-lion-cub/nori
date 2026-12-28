'use server';

import type { CommentPage, MyCommentPage } from '@/interfaces/comment';
import type { Result } from '@/interfaces/result';
import { toErrorCode } from '@/lib/api-error';
import { getLang } from '@/lib/i18n/server';
import {
  createComment,
  deleteComment,
  fetchComments,
  fetchMyComments,
  updateComment,
} from './api';
import {
  cleanContent,
  isScore,
  validateComment,
  type CommentInput,
} from './rules';

const INVALID = { ok: false, code: 'BAD_USER_INPUT' } as const;

const isId = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n > 0 && n < 2 ** 31;

const isCursor = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 200;

function toInput(input: CommentInput): CommentInput | null {
  if (!isScore(input?.rating) || typeof input.content !== 'string') return null;
  const cleaned = {
    rating: input.rating,
    content: cleanContent(input.content),
  };
  return Object.keys(validateComment(cleaned)).length === 0 ? cleaned : null;
}

async function run<T>(task: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await task() };
  } catch (error) {
    return { ok: false, code: toErrorCode(error) };
  }
}

// Server Action은 누구나 호출할 수 있으므로 입력값을 다시 검증한다.
// 권한(로그인·작성자)은 API가 최종 판단한다.
export async function loadMoreComments(
  itemId: number,
  after: string,
): Promise<Result<CommentPage>> {
  if (!isId(itemId) || !isCursor(after)) return INVALID;
  return run(async () => fetchComments(itemId, await getLang(), after));
}

export async function loadMoreMyComments(
  after: string,
): Promise<Result<MyCommentPage>> {
  if (!isCursor(after)) return INVALID;
  return run(async () => fetchMyComments(await getLang(), after));
}

export async function submitComment(
  itemId: number,
  input: CommentInput,
): Promise<Result<void>> {
  const cleaned = toInput(input);
  if (!isId(itemId) || !cleaned) return INVALID;
  return run(async () => createComment(itemId, cleaned, await getLang()));
}

export async function editComment(
  id: number,
  input: CommentInput,
): Promise<Result<void>> {
  const cleaned = toInput(input);
  if (!isId(id) || !cleaned) return INVALID;
  return run(() => updateComment(id, cleaned));
}

export async function removeComment(id: number): Promise<Result<void>> {
  if (!isId(id)) return INVALID;
  return run(() => deleteComment(id));
}
