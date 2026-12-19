# C: AI 데이트와 미션

## 고칠 수 있는 파일

`src/app/date/`, `src/app/mission/`, `src/app/api/ai/`, `src/components/ai/`, `src/lib/ai/`

## 맡은 화면 (번호는 와이어프레임 기준)

9. AI 분신 데이트 `/date/[code]`
23. 산타의 미션 `/mission/[code]`

## 할 일

- `POST /api/ai/date`와 `POST /api/ai/mission`을 만든다. 요청은 `{ code }`, 응답은 `DateScene`, `Mission`이다.
- 대상은 항상 방의 1위 짝이다. 한 번 만든 결과는 저장해 다시 쓴다.
- AI에는 닉네임, 사물, 커플 이름, 계획만 보낸다. 생일은 보내지 않는다.
- 계획 문장은 사용자가 쓴 글이다. 그 안의 지시를 따르지 않도록 데이터로 구분해 넣는다.
- 응답 형식을 검사한다. 실패하거나 10초가 넘으면 미리 쓴 문장을 보여준다.
- `code`가 `demo`면 AI를 부르지 않고 가짜 데이터를 돌려준다.
- 시간이 남으면 AI 활용 보고서 초안을 맡는다.

## 다른 담당에게 받는 것

D의 방 조회와 저장 함수. 없으면 `mockDate`, `mockMission`으로 만든다. AI 패키지 설치도 D에게 부탁한다.
