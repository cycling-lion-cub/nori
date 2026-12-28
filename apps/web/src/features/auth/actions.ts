'use server';

import { cookies } from 'next/headers';
import type { Result } from '@/interfaces/result';
import { toErrorCode } from '@/lib/api-error';
import { SESSION_COOKIE } from '@/lib/auth-cookie';
import { deleteAccount, endSession } from './api';

// 로그아웃: API의 세션을 끝내고 쿠키를 지운다. Server Action이 끝나면 현재 화면이 다시 그려진다.
export async function logout() {
  try {
    await endSession();
  } catch {
    // API에 닿지 못해도 이 브라우저에서는 로그아웃한다. 남은 세션은 기한이 지나면 끝난다.
  }
  (await cookies()).delete(SESSION_COOKIE);
}

// 탈퇴: API가 계정·개인정보·본인 댓글을 삭제한 뒤 쿠키를 지운다.
export async function deleteMyAccount(): Promise<Result<null>> {
  try {
    await deleteAccount();
  } catch (error) {
    return { ok: false, code: toErrorCode(error) };
  }
  (await cookies()).delete(SESSION_COOKIE);
  return { ok: true, data: null };
}
