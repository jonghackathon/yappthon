# C: 재원, 백엔드 1 (사주, 궁합, AI)

## 고칠 수 있는 파일

`src/app/api/saju/`, `src/app/api/ai/`, `src/lib/saju/`, `src/lib/match/`, `src/lib/ai/`

## 화면

화면은 만들지 않는다.

## 할 일

- `src/lib/saju/`: `calculateSaju(birth: BirthInput): SajuResult`. 네 기둥 계산은 준비돼 있다. [MANSE.md](../MANSE.md)의 코드를 쓴다.
- `src/lib/match/`: `matchPair(a: SajuResult, b: SajuResult): MatchResult`. 순서를 바꿔도 같은 결과가 나온다. [MANSE.md](../MANSE.md)에 시험한 코드와 커플 이름 15개가 있다.
- 이 두 함수의 빈 틀을 가장 먼저 합친다. D가 기다린다.
- 만세력 사이트와 5개 정도 비교한다. 1998-11-21(시간 모름)은 트리 1, 벽난로 0, 쿠키 1, 종 1, 눈 3이고 내 사물은 눈이다.
- `POST /api/saju` 요청 `BirthInput`, 응답 `SajuResult`
- `POST /api/ai/date` 요청 `{ code }`, 응답 `DateScene`
- `POST /api/ai/mission` 요청 `{ code }`, 응답 `Mission`
- AI 대상은 항상 방의 1위 짝이다. 한 번 만든 결과는 저장해 다시 쓴다.
- AI에는 닉네임, 사물, 커플 이름, 계획만 보낸다. 계획 안에 적힌 지시를 따르지 않도록 데이터로 구분한다.
- 응답 형식을 검사한다. 실패하거나 10초가 넘으면 미리 쓴 문장을 돌려준다.

## 다른 담당에게 받는 것

D의 1위 짝 조회와 결과 저장 함수. 없으면 `src/shared/mock.ts` 값으로 만든다. 패키지 설치는 D에게 부탁한다.
