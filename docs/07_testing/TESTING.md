# 테스트와 검증

- 목적 및 범위: 테스트를 실행하는 방법, CI가 확인하는 것, 지금까지 검증한 범위를 적는다.
- 담당 역할: 백엔드(하경), 웹(경래), CI(홍균)
- 최종 갱신: 2026-12-28
- 합의 상태: 제안
- 구현 상태: 진행 중(웹은 단위 테스트만 있음)
- 검증 상태: 부분 검증(아래 "검증한 것과 못 한 것")

## 실행

DB가 켜져 있고 루트 `.env`가 있어야 한다. 루트에서 실행한다.

```bash
docker compose up -d --wait db   # 테스트용 DB도 이 서버에 만든다
pnpm db:test:prepare             # 테스트용 DB를 만들고 마이그레이션을 적용한다
pnpm test                        # server, cron, web의 모든 테스트
```

`db:test:prepare`는 처음 한 번, 그리고 마이그레이션이 늘 때마다 다시 실행한다. 이미 있는 DB는 지우지 않는다.

| 범위             | 명령                                          |
| ---------------- | --------------------------------------------- |
| 앱 하나          | `pnpm --filter @nori/cron test`               |
| 단위 테스트만    | `pnpm --filter @nori/server test:unit`        |
| 통합 테스트만    | `pnpm --filter @nori/server test:integration` |
| 서버 e2e만       | `pnpm --filter @nori/server test:e2e`         |
| 고칠 때마다 다시 | `pnpm --filter @nori/cron test:watch`         |

앱 하나만 실행할 때는 `@nori/database`가 빌드되어 있어야 한다. 처음이면 `pnpm build`를 먼저 실행한다. `pnpm test`는 알아서 빌드한다. 웹의 테스트는 DB, `.env`, 빌드가 모두 필요 없다.

## 테스트용 DB

| DB                 | 쓰는 앱  |
| ------------------ | -------- |
| `nori_server_test` | `server` |
| `nori_cron_test`   | `cron`   |

- 두 앱의 테스트가 함께 돌아도 서로의 데이터를 지우지 않게 나눴다.
- `DATABASE_URL`에서 DB 이름만 바꿔 접속하므로 따로 설정할 것이 없다.
- 통합 테스트는 시작할 때 테이블을 비운다. 이름이 `_test`로 끝나지 않는 DB에서는 실행되지 않는다.
- 같은 DB 서버에서 같은 앱의 테스트를 동시에 두 번 돌리지 않는다. 서로의 데이터를 지운다.

## 종류

| 위치                                                         | 대상                                                                                                     |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `apps/server/test/unit`, `apps/cron/test/unit`               | 계산, 응답 해석, 번역 검사처럼 DB가 없는 규칙. 실행 설정 때문에 `DATABASE_URL`은 필요하다.               |
| `apps/server/test/integration`, `apps/cron/test/integration` | 실제 PostgreSQL을 쓰는 조회, 저장, 제약                                                                  |
| `apps/web/test/unit`                                         | 웹의 응답 변환, 입력 검사, 에러 문구, 쿠키와 주소 규칙([FRONTEND](../04_development/FRONTEND.md#테스트)) |
| `apps/server/test/e2e`                                       | HTTP로 부르는 댓글 흐름과 에러 형식                                                                      |

- 파일 이름은 `*.test.ts`로 끝낸다.
- **실제 TourAPI, Gemini, Google을 부르지 않는다.** 가짜 응답을 쓴다. 설정이 키를 빈 값으로 바꾸므로 `.env`의 키가 섞이지 않는다.
- 웹의 화면은 자동으로 확인하지 않는다. 브라우저로 본다. 공통 UI는 개발 서버의 `/dev/ui`에서 한눈에 본다. 운영 빌드에는 없는 주소다.
- 브라우저로 볼 데이터는 `pnpm db:seed`로 넣는다([샘플 데이터](../03_data/INGESTION.md#샘플-데이터)). 자동 테스트는 이 데이터를 쓰지 않는다.

## CI

`.github/workflows/ci.yml`이 PR과 `main`에 올릴 때 차례로 실행한다. 하나라도 실패하면 멈춘다.

| 순서 | 명령                                                                                                                            | 확인하는 것                        |
| ---- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| 1    | `pnpm install --frozen-lockfile`                                                                                                | lockfile이 `package.json`과 맞는지 |
| 2    | `pnpm format:check`                                                                                                             | 포맷. 문서도 포함한다.             |
| 3    | `pnpm lint`                                                                                                                     | 린트 오류. 경고는 통과한다.        |
| 4    | `pnpm check-types`                                                                                                              | 타입                               |
| 5    | `pnpm db:test:prepare`                                                                                                          | 빈 DB에 마이그레이션이 적용되는지  |
| 6    | `pnpm test`                                                                                                                     | `server`, `cron`, `web`의 테스트   |
| 7    | `pnpm schema:generate`, `pnpm --filter @nori/database contract:emit`, `pnpm --filter @nori/web codegen`, `git diff --exit-code` | 커밋한 생성 파일이 최신인지        |
| 8    | `pnpm build`                                                                                                                    | 전체 빌드                          |

CI가 보지 않는 것: Docker 이미지 빌드, 화면, 문서의 링크, 브랜치와 커밋 이름.

## 검증한 것과 못 한 것

통합 레포에서 실행한 결과만 적는다. 원 레포의 결과는 옮기지 않는다.

| 대상                                                  | 커밋           | 결과                                      |
| ----------------------------------------------------- | -------------- | ----------------------------------------- |
| `pnpm format:check`, `pnpm check-types`, `pnpm build` | `8c27773`      | 통과                                      |
| `pnpm lint`                                           | `8c27773`      | 오류 0. 경고는 남아 있다.                 |
| 생성 파일을 다시 만들기                               | `8c27773`      | 커밋한 파일과 차이 없음                   |
| `cron` 테스트                                         | `8c27773`      | 235개 통과                                |
| `server` 테스트                                       | `8c27773`      | 403개 통과(단위·통합 382, e2e 21)         |
| `web` 테스트                                          | `8c27773`      | 113개 통과                                |
| 샘플 데이터로 본 웹 화면                              | `8c27773`      | 아래 목록을 확인                          |
| `server` 컨테이너                                     | `8b8bea7` 이후 | `GET /api/health`가 200                   |
| 웹의 공통 UI                                          | 기록 없음      | `/dev/ui`에서 데스크톱과 모바일 폭을 확인 |

### 브라우저에서 확인한 것

`pnpm db:seed`의 데이터로 `server`와 `web`을 켜고 영어와 한국어, 데스크톱과 375px 폭에서 보았다. 로그인 상태는 개발용 DB에 세션을 넣어 만들었다.

- 홈, 축제와 여행지 목록, 상세의 사진·날씨·근처 장소·댓글, 마이페이지, 로그아웃
- 댓글 쓰기와 지우기. 별점이 없으면 오류가 나온다.
- 세션이 끝난 뒤 다시 들어오면 쓰던 댓글과 별점이 돌아온다. 조작한 돌아갈 주소는 `/`로 간다.
- 번역이 없는 축제는 영어에서 404, 한국어에서 보인다. 그 404 화면에서 언어를 바꾸면 내용이 나온다.
- 닫아 둔 `/food`는 상태 코드 404를 준다.

**확인하지 못한 것**

- 실제 TourAPI와 Gemini를 쓰는 수집과 번역
- 실제 Google 계정으로 하는 로그인. 자동 테스트는 가짜 Google을 쓰고, 화면은 개발용 DB에 세션을 직접 넣어 확인했다.
- HTTPS로 배포한 환경
- GitHub에서 도는 CI. 원격 저장소가 아직 없다.
- 실제 휴대폰과 여러 브라우저

기능별 확인 결과는 `QA_RESULTS.md`(작성 예정)에, 공개 전 점검은 `RELEASE_CHECKLIST.md`(작성 예정)에 적는다.

## 결과를 적는 방법

실행한 명령, 커밋, 결과, 확인하지 못한 범위를 함께 적는다. 테스트가 통과한 것과 실제 서비스가 동작하는 것을 나눠 적는다.

## 관련 문서와 출처

- [CONTRIBUTING](../08_collaboration/CONTRIBUTING.md), [ENVIRONMENT](../06_infrastructure/ENVIRONMENT.md)
- `하경:docs/architecture.md`, `영환:docs/07_testing/TESTING.md`([보관 목록](../09_archive/README.md))
