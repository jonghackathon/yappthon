# API 약속

모양은 모두 `src/shared/types.ts`에 있다. 흐름 그림은 [structure.html](structure.html)에 있다.

- 실패하면 상태 코드와 `{ "error": "화면에 그대로 보여줘도 되는 문구" }`가 온다.
- 본인 확인은 로그인 없이 **쿠키**로 한다. 방이나 트리마다 따로 굽는다. 화면은 신경 쓰지 않아도 된다.
- 코드가 `demo`면 DB 없이 `src/shared/mock.ts`의 값이 온다. 화면은 `demo`로 먼저 만든다.
- 생일은 POST 본문으로만 보낸다. 응답에는 생일이 다시 오지 않는다.

## 트리 (인스타 링크, QR)

트리 주인과 걸린 사람끼리만 궁합을 본다. 순위, 이름, 결과지는 누구에게나 전부 보인다.

| 요청 | 보내는 값 | 받는 값 |
|---|---|---|
| `POST /api/trees` | `JoinInput` | `{ code }` 만든 사람이 주인이 된다 |
| `GET /api/trees/[code]` | | `TreeView` |
| `POST /api/trees/[code]/members` | `TreeJoinInput` | `TreeJoinResult` 바로 들어가면 `status: "in"`과 `pair`, 몰리면 `status: "waiting"` |
| `GET /api/trees/[code]/live` | | SSE. `tree`(`TreeLive`)와 `me`(`LiveMe`) 이벤트가 바뀔 때마다 온다 |
| `GET /api/trees/[code]/live?once=1` | | `{ tree, me }` 한 번. SSE가 막힐 때 2초 폴링용 |

- `TreeView.viewer`로 화면을 나눈다. `owner` 내 트리, `guest` 이미 걸린 사람, `visitor` 처음 온 사람.
- `ranking`은 걸린 사람 전원의 순위다. 점수가 높은 순이고, 동점이면 먼저 걸린 사람이 위다. 배열 순서가 곧 등수다.
- `myPair`는 걸린 사람이 볼 때 나와 주인의 궁합이다. `ranking` 안에도 들어 있다.
- 같은 사람이 다시 걸리면 새로 넣지 않고 같은 `memberId`를 준다. 트리는 100명까지다.
- **입장 대기 줄**: 걸리면 대기표를 받고, DB 함수 `tree_tick`이 트리마다 잠금을 잡고 순서대로 들여보낸다. 줄이 길수록 빨리 들여보내서 100명이 한꺼번에 와도 20초 안에 들어간다. 정원을 넘친 사람은 바로 `me.status: "full"`이 된다.
- **자리**: 발표장 QR(`/tree/[code]?seat=1`)로 들어오면 `seat: { team: 1~30, seat: 1~4 }`를 보낸다. 이미 누가 고른 자리면 `409`. 동시에 같은 자리를 고르면 먼저 들어간 사람이 갖고, 나중 사람은 자리 없이 들어간다(`seatLost`).
- **실시간**: 화면은 `src/components/tree/useTreeLive.ts`를 쓴다. 서버 인스턴스마다 트리 하나에 타이머 하나만 DB를 보고 붙은 화면 모두에 보낸다. 걸린 직후에는 새 쿠키로 다시 붙어야 내 순서가 온다(`reconnect()`).
- **발표 화면**: `/tree/[code]/stage`. 자리 지도, QR, 대기 줄, 순위, 이 방의 기운. `/tree/demo/stage`는 DB 없이 사람이 계속 들어오는 리허설이다.
- **트리 만들기**: `/start?tree=new`로 들어가 생일을 넣으면 트리를 만들고 `/tree/[code]`로 간다.
- 트리 주소: `/tree/[code]`. QR은 이 주소를 `qrcode.react`의 `<QRCodeSVG value={주소} />`로 그린다.

## 결과지

| 요청 | 받는 값 |
|---|---|
| `GET /api/reports/[code]/[pairId]` | `PairReport` |

- `pairId`는 `RankedPair.pairId`에 있다. 트리와 방 모두 같은 주소를 쓴다. 화면 주소는 `/report/[code]/[pairId]`.
- 트리의 결과지는 누구나 볼 수 있다. 순위의 아무 줄이나 눌러 들어간다.
- 방의 결과지는 두 사람 본인과 3위 안의 짝(3명 이상일 때)만 볼 수 있다. 나머지는 `403`.
- `points`의 `tone`: `good` 끌리는 점, `care` 조심할 점, `info` 풀이. `howScored`와 “재미로 보는 궁합” 문구를 꼭 보여준다.
- 문장은 AI가 쓰고, AI가 없거나 실패하면 규칙으로 쓴 문장이 온다. 화면에서는 구분하지 않아도 된다. 처음 열 때 최대 10초 걸릴 수 있으니 로딩을 보여준다.

## 명예의 전당

| 요청 | 받는 값 |
|---|---|
| `GET /api/ranking` | `FameEntry[]` 트리마다 1등 짝 하나씩, 10위까지 |

이름은 오지 않는다. `code`로 트리에, `code`와 `pairId`로 결과지에 들어갈 수 있다. 아직 아무도 없으면 빈 배열이다.

## 단톡방 방

모든 사람끼리 짝을 짓고 3명부터 순위를 연다.

| 요청 | 보내는 값 | 받는 값 |
|---|---|---|
| `POST /api/rooms` | `{ member: JoinInput }` | `{ code }` 방 이름은 만든 사람 닉네임으로 “지수님의 단톡방” |
| `GET /api/rooms/[code]` | | `RoomView` |
| `POST /api/rooms/[code]/members` | `JoinInput` | `{ memberId }` |

## 회원과 내 트리

| 방법 | 주소 | 보내는 것 | 받는 것 |
|---|---|---|---|
| POST | `/api/auth/signup` | `{ nickname, password, birth, contact?, matchingOpen? }` | `UserProfile`. 내 트리가 자동으로 생긴다 |
| POST | `/api/auth/login` · `/api/auth/logout` | `{ nickname, password }` | `UserProfile` |
| GET | `/api/auth/me` | 없음 | `{ user: UserProfile \| null }` |
| GET | `/api/me/trees` | 없음 | `MyTrees` (내가 만든 트리, 내가 걸린 트리). 로그인 안 했으면 401 |
| GET/POST | `/api/match` · `/api/match/respond` | `{ targetUserId }` · `{ requestId, action }` | 매칭. 연락처는 양쪽이 수락했을 때만 내려간다 |

로그인한 회원이 트리를 만들거나 걸리면 `user_trees`에 남겨 `/my`에서 모아 본다. 다른 기기에서 이미 걸린 트리에 또 걸리면 409를 돌려준다.
모든 API 응답에는 `Cache-Control: private, no-store`가 붙는다. 보는 사람마다 내용이 달라서다.

## 사주와 AI

| 요청 | 보내는 값 | 받는 값 |
|---|---|---|
| `POST /api/saju` | `BirthInput` | `SajuResult` 진단서 |

## 서버 코드 위치

| 위치 | 하는 일 |
|---|---|
| `src/lib/manse` | 생일 → 네 기둥 |
| `src/lib/saju` | 네 기둥 → 사물, 기운 개수 |
| `src/lib/match` | 두 사람 → 점수, 커플 이름 |
| `src/lib/report/manse.ts` | 만세력(일주)으로 찾는 궁합 근거: 십성, 짝의 자리, 천간합, 일지의 합과 충, 신강과 신약, 음양 |
| `src/lib/report/index.ts` | 다섯 기운으로 찾는 근거, 근거 모으기(`buildEvidence`), 규칙 결과지(`buildReport`) |
| `src/lib/report/prompt.ts` | 근거 → AI 프롬프트, AI 답 검사, `{A}` `{B}` 이름 채우기 |
| `src/lib/report/model.ts` | 결과지 프롬프트를 AI에 보낸다. `src/lib/ai/model.ts`를 쓴다 |
| `src/lib/db` | 저장, 조회, 누가 볼 수 있는지. AI 저장(`loadAiResult`, `saveAiResult`, `canCallAi`) |
| `supabase/schema.sql` | 테이블. Supabase SQL Editor에서 실행한다 |

## 결과지를 AI로 쓰려면

서버 환경 변수 `AI_GATEWAY_API_KEY`와 `AI_GATEWAY_MODEL`이 둘 다 있어야 AI가 쓴다. 없으면 규칙 결과지가 나간다(`.env.example` 참고).
Vercel AI Gateway 무료 등급에서는 `google/gemini-2.5-flash-lite`가 3초쯤에 답하고 검사를 통과했다. 다른 모델은 크레딧을 사야 열린다.

1. 코드가 일주와 기운 개수로 근거를 찾는다(보통 8~11개, 중요한 순서).
2. 근거를 전부 프롬프트에 넣어 AI에게 4~6개를 골라 쓰게 한다. 이름은 `{A}`, `{B}`, 생일과 일주의 아래 글자는 보내지 않는다.
3. 답의 모양과 길이를 검사하고 짝마다 한 번만 저장한다. 실패하거나 20초가 넘으면 규칙 결과지(근거 앞의 6개)를 보여준다.

규칙 검사: `node --experimental-strip-types src/lib/report/report.test.mjs` (Node 22.6 이상)

## 입력 제한

- 닉네임 1~12자
- 생일은 1912~2050년 양력. 틀리면 `400`과 “생년월일이나 태어난 시간을 다시 확인해 주세요.”
- 방은 30명까지. 다 차면 `409`
