# 로그인과 세션

- 목적 및 범위: 서버가 Google로 회원을 확인하고 세션을 유지하는 규칙을 정한다. 웹의 화면과 이동 흐름은 작성 예정(웹 연결 작업 뒤)이다.
- 담당 역할: 백엔드(하경), 웹 연결(경래)
- 최종 갱신: 2026-12-28
- 합의 상태: 제안(D-013)
- 구현 상태: 진행 중(서버는 구현, 웹 연결은 진행 중)
- 검증 상태: 부분 검증(가짜 Google을 쓰는 자동 테스트만. **실제 Google 계정으로 확인한 적 없음**)

정한 이유와 기각한 방법은 [ADR 0003](../08_collaboration/adr/0003_SESSION_LOGIN.md)에 있다. 정본 파일은 `apps/server/src/auth/`다.

## 로그인하는 두 방법

| 뮤테이션                                 | 보내는 것                    | 필요한 환경 변수                                           |
| ---------------------------------------- | ---------------------------- | ---------------------------------------------------------- |
| `loginWithGoogleCode(code, redirectUri)` | 동의 화면에서 받은 인가 코드 | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CORS_ORIGINS` |
| `login(idToken)`                         | Google ID 토큰               | `GOOGLE_CLIENT_ID`                                         |

`loginWithGoogleCode`는 코드를 ID 토큰으로 바꾼 뒤 `login`과 똑같이 처리한다. 결과도 같다.

1. ID 토큰의 서명, 만료, 발급한 곳, 받는 곳(`GOOGLE_CLIENT_ID`)을 검사한다.
2. Google 계정 식별값(`sub`)으로 회원을 찾는다. 없으면 만든다. 이메일이 같아도 식별값이 다르면 다른 회원이다.
3. 세션을 만들고 응답의 `Set-Cookie`로 토큰을 보낸다.

- 이름은 처음 로그인할 때만 저장한다. 성을 뺀 이름(`given_name`)을 쓰고, 없으면 전체 이름(`name`)을 쓴다. 이메일은 로그인할 때마다 맞춘다.
- 이메일과 이름이 토큰에 있어야 한다. 웹은 동의 화면에서 `openid`, `email`, `profile` 범위를 요청한다.
- 코드와 토큰, Google의 비밀 값은 DB와 로그에 남기지 않는다.
- `state` 확인은 서버가 하지 않는다. 동의 화면을 여는 웹의 몫이다.

### `redirectUri` 허용 규칙

`CORS_ORIGINS`에 있는 출처 뒤에 `/auth/google/callback`을 붙인 주소와 **글자까지 같아야** 한다. 물음표 뒤의 값이나 끝의 `/`가 붙어도 거절하고, 거절하면 Google에 보내지 않는다.

- **개발에서도 검사한다.** 코드의 기본값은 빈 값이고, `.env.example`의 예시 값은 `CORS_ORIGINS=http://localhost:3000`이다. 값이 비어 있거나 웹 주소와 다르면 이 방법의 로그인이 모두 `BAD_USER_INPUT`이다. 웹 포트를 바꾸면 이 값도 함께 바꾼다.
- `CORS_ORIGINS`의 주소 끝에 `/`를 붙이지 않는다.
- 같은 주소를 Google Cloud Console의 승인된 리디렉션 URI에도 넣는다.

## 세션

| 항목      | 값                                                                                                          |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| 유효기간  | 로그인한 때부터 7일. 사용해도 늘지 않는다.                                                                  |
| 토큰      | 무작위 32바이트. 회원의 브라우저에만 있다.                                                                  |
| DB        | `Session` 테이블에 토큰의 SHA-256 해시, 회원, 끝나는 때, 만든 때를 저장한다. 토큰의 원본은 저장하지 않는다. |
| 쿠키 이름 | `nori_session`                                                                                              |
| 쿠키 속성 | `HttpOnly`, `SameSite=Lax`, `Path=/`, 세션과 같은 만료. 운영에서 `Secure`                                   |

- 요청마다 쿠키의 토큰을 해시로 바꿔 세션을 찾는다. 없거나 끝났으면 비회원이다.
- 기기마다 세션이 따로다. `logout`은 지금 기기의 세션을 지우고 쿠키를 지운다.
- `deleteMyAccount`는 회원과 함께 모든 세션, 댓글, 좋아요를 지운다. 다시 로그인하면 새 회원이다.
- 만료된 세션의 행을 지우는 작업은 없다.

로그인이 필요한 API에는 `LoginGuard`를 붙인다. 쓰는 방법은 [BACKEND](BACKEND.md#로그인한-회원만-쓰는-기능)에 있다.

## 환경 변수

이름과 기본값의 정본은 [ENVIRONMENT](../06_infrastructure/ENVIRONMENT.md)다. 셋 다 없어도 서버는 켜진다. `GOOGLE_CLIENT_SECRET`은 `server`에만 둔다.

## 에러

| 상황                                                        | 코드                     |
| ----------------------------------------------------------- | ------------------------ |
| `code`나 `idToken`이 비었거나 `redirectUri`가 허용되지 않음 | `BAD_USER_INPUT`         |
| 코드가 틀렸거나, 만료되었거나, 이미 씀                      | `UNAUTHENTICATED`        |
| ID 토큰이 없거나 잘못됨. 이메일이나 이름이 없음             | `UNAUTHENTICATED`        |
| Google에 연결하지 못했거나 클라이언트 설정이 틀림           | `EXTERNAL_SERVICE_ERROR` |
| `loginWithGoogleCode`에 필요한 Google ID나 비밀 값이 없음   | `SERVICE_UNAVAILABLE`    |
| `login`에 필요한 `GOOGLE_CLIENT_ID`가 없음                  | `INTERNAL_SERVER_ERROR`  |
| 로그인이 필요한 API를 비회원이 부름                         | `UNAUTHENTICATED`        |

로그인에 실패하면 쿠키를 보내지 않고 회원과 세션도 만들지 않는다. 코드의 뜻은 [API_CONTRACT](API_CONTRACT.md#에러)에 있다.

## 웹 흐름

작성 예정이다. 웹을 이 방식에 연결하는 작업이 끝난 뒤에 적는다. 정한 방향은 Next.js 서버가 세션 쿠키를 브라우저와 API 사이에서 전달하는 것이다(D-013).

## 검증 기준

`apps/server/test/integration`의 `login.test.ts`, `login-with-code.test.ts`, `session.test.ts`, `delete-account.test.ts`가 확인한다. Google은 가짜로 바꾼다.

확인하지 못한 것은 실제 동의 화면에서 받은 코드의 교환, 실제 ID 토큰의 검사, 휴대폰과 앱 안 브라우저의 로그인이다.

## 미정 사항

- 인가 코드 방식으로 확정하는가, `login(idToken)`을 남기는가(하경, 경래)
- 유효기간. 팀 기획서는 30일에 사용하면 연장이었다(팀).
- 만료된 세션을 지우는 방법(하경)

## 관련 문서와 출처

- [API_CONTRACT](API_CONTRACT.md), [ENVIRONMENT](../06_infrastructure/ENVIRONMENT.md), [API_KEY_SETUP](../03_data/API_KEY_SETUP.md)
- `하경:docs/designs/mvp-1/05-google-login.md`([보관 목록](../09_archive/README.md))
