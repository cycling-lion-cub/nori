# 캐릭터

- 목적 및 범위: 화면을 함께 다니는 캐릭터의 생김새, 쓰는 법, 만든 방법과 참고한 자료를 적는다.
- 담당 역할: 미정
- 최종 갱신: 2026-12-31
- 합의 상태: 검토 중(캐릭터와 이름은 정하지 않음. `DESIGN.md`의 방향과 달라 경래의 확인 필요)
- 구현 상태: 진행 중(시안)
- 검증 상태: 부분 검증(자동 테스트와 헤드리스 브라우저의 화면. 실제 휴대폰은 미확인)

## 생김새

복을 담는 **복주머니**다. "흩어진 장소를 주머니에 담아 두었다가 맞는 것만 꺼내 준다"는 서비스의 이야기와 이어진다.

| 부분        | 가져온 것                         |
| ----------- | --------------------------------- |
| 몸          | 감빛 비단 주머니. 끈 밑의 잔주름  |
| 주머니 입구 | 색동 띠                           |
| 끈과 장식   | 옥색 끈과 노리개 술               |
| 얼굴        | 큰 눈, 볼, 작은 입. 눈썹으로 표정 |

pickle.com에서는 말랑하게 눌리고 늘어나는 움직임만 참고했다. 캐릭터의 모양과 그림은 가져오지 않았다.

## 쓰는 법

```tsx
import { Character } from '@/features/character/Character';

<Character mood="hello" size={200} />;
```

| 값          | 내용                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------- |
| `mood`      | `idle`, `hop`, `wonder`, `hello`, `think`, `search`, `happy`, `sad`, `sleep`. 기본 `idle` |
| `look`      | `'pointer'`(기본, 마우스를 본다) 또는 `{ x, y }`. -1은 왼쪽·위, 1은 오른쪽·아래           |
| `size`      | 너비(px). 없으면 부모의 너비를 채운다                                                     |
| `className` | 바깥 요소에 더할 클래스                                                                   |

- 손과 술은 자리 밖으로 조금 나간다. 위로 너비의 절반, 옆으로 4분의 1을 비운다. 부모에 `overflow: hidden`이 있으면 잘린다.
- 장식이라 화면 낭독기는 읽지 않는다. 뜻은 옆의 글로 전한다.
- 한 화면에 셋까지만 둔다. 하나마다 WebGL을 따로 쓴다.
- 표정은 개발 서버의 `/dev/character`에서 모두 볼 수 있다.
- `features/companion/Companion.tsx`가 모든 화면을 돌아다니는 캐릭터다. 캐릭터가 주인공인 구역에 `data-companion-stage`를 붙이면 그 구역이 보이는 동안 비켜난다.

## 만든 방법

- 모델 파일과 3D 라이브러리 없이 WebGL 셰이더로 그린다. 의존성을 더하지 않았다.
- 보이지 않으면 그리지 않는다. 느린 기기에서는 해상도를 낮춘다.
- WebGL을 쓸 수 없거나 소프트웨어로 그려야 하는 기기에서는 평면 그림(`Buddy.tsx`)이 나온다.
- 움직임 줄이기를 켜면 자세 하나로 멈춰 있고, 돌아다니지 않는다. 도우미 창의 "캐릭터 멈추기"로도 멈춘다.

## 참고한 자료

2026-12-31에 확인했다.

| 자료                                                                                                                        | 참고한 것                                                                              |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [Pickle](https://pickle.com/)                                                                                               | 캐릭터마다 다른 동작, 눌렸다가 늘어나며 뛰는 느낌                                      |
| [Contra Labs](https://contralabs.com/), [토스](https://toss.im/)                                                            | 스크롤에 이어지는 장면, 말이 차례로 떠오르는 방식                                      |
| [유가크루 위키: 복주머니](https://www.yugacrew.com/yugawiki/%EB%B3%B5%EC%A3%BC%EB%A8%B8%EB%8B%88)                           | 복을 담는 주머니라는 뜻, 설에 주고받는 풍습                                            |
| [한국민족문화대백과: 노리개](https://encykorea.aks.ac.kr/Article/E0012731)                                                  | 끈, 매듭, 술로 이루어진 구성과 행복을 비는 뜻                                          |
| [Squash and stretch](https://en.wikipedia.org/wiki/Squash_and_stretch)                                                      | 모양이 바뀌어도 부피는 그대로 두는 원칙                                                |
| [Duolingo의 캐릭터](https://blog.duolingo.com/world-character-visemes)                                                      | 상태마다 자세를 두고 섞는 구조, 가만히 있을 때의 눈 깜빡임                             |
| [Inigo Quilez: 거리 함수](https://iquilezles.org/articles/distfunctions)                                                    | 타원체, 캡슐, 부드럽게 잇는 계산식. 페이지에 라이선스 표시가 없어 공개 전에 확인한다   |
| [The New Stack: Clippy의 실패](https://thenewstack.io/humanity-vs-clippy-lessons-from-microsofts-failed-virtual-assistant/) | 같은 말을 되풀이하는 도우미가 미움받은 사례. 그래서 멈췄을 때만 말하고 끌 수 있게 했다 |

## 미확정·남은 일

- [ ] 캐릭터와 이름을 정한다. 지금은 복주머니 시안이다.
- [ ] 경래와 `DESIGN.md`의 방향을 맞춘다.
- [ ] 실제 휴대폰에서 속도와 배터리를 확인한다.

## 관련 문서와 출처

- [DESIGN](../../DESIGN.md), [WEB_SCREENS](../04_development/WEB_SCREENS.md)
- 코드: `apps/web/src/features/character/`, `apps/web/src/features/companion/`
