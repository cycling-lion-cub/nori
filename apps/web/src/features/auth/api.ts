import { print } from 'graphql';
import { cache } from 'react';
import { parseSessionCookie } from '@/lib/auth-cookie';
import { graphqlClient } from '@/lib/graphql';
import { viewerHeaders } from '@/lib/viewer';
import {
  DeleteMyAccountDocument,
  LoginWithGoogleCodeDocument,
  LogoutDocument,
  MeDocument,
} from './queries';

export type Viewer = { id: number; displayName: string };

// 지금 로그인한 회원(없거나 세션이 끝났으면 null). 한 요청 안에서는 한 번만 묻는다.
// 비로그인 방문자는 API를 부르지 않는다.
export const fetchMe = cache(async (): Promise<Viewer | null> => {
  const headers = await viewerHeaders();
  if (Object.keys(headers).length === 0) return null;
  try {
    const { me } = await graphqlClient.request(MeDocument, undefined, headers);
    return me && { id: me.id, displayName: me.name };
  } catch {
    return null;
  }
});

// Google 인가 코드로 로그인하고, API가 발급한 세션 쿠키를 돌려준다.
export async function loginWithGoogleCode(code: string, redirectUri: string) {
  const { headers } = await graphqlClient.rawRequest(
    print(LoginWithGoogleCodeDocument),
    { code, redirectUri },
  );
  const session = parseSessionCookie(headers.getSetCookie());
  if (!session) throw new Error('로그인 응답에 세션 쿠키가 없습니다.');
  return session;
}

export async function endSession() {
  await graphqlClient.request(LogoutDocument, undefined, await viewerHeaders());
}

export async function deleteAccount() {
  await graphqlClient.request(
    DeleteMyAccountDocument,
    undefined,
    await viewerHeaders(),
  );
}
