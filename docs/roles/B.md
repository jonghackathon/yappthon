# B: 최호, 프론트엔드 2 (방, 랭킹, AI 데이트)

## 고칠 수 있는 파일

`src/app/room/`, `src/app/date/`, `src/app/mission/`, `src/components/room/`, `src/components/date/`

## 맡은 화면 (번호는 와이어프레임 기준)

- 18. 방 만들기 `/room/new`
- 19. 단톡방 링크로 들어옴 `/room/[code]` (아직 들어오지 않은 사람)
- 20. 3명이 모이면 열려요 `/room/[code]` (3명 미만)
- 22. 케미 순위판 `/room/[code]` (3명 이상)
- 9. AI 분신 데이트 `/date/[code]`
- 23. 산타의 미션 `/mission/[code]`

## 할 일

- `/room/new`는 `sessionStorage`의 `joinInput`을 읽어 `POST /api/rooms`를 부른다. 값이 없으면 `/start`로 보낸다.
- `/room/[code]`는 `GET /api/rooms/코드`를 3초마다 다시 부른다.
- `myBest`가 null이면 아직 들어오지 않은 사람이거나 혼자인 상태다. `joined` 값으로 구분한다.
- 코드가 `demo`면 `mockRoom`, `mockDate`, `mockMission`을 보여주고 “데모”라고 표시한다.
- 점수를 화면에서 계산하지 않는다. 받은 값만 보여준다.
- 시간이 남으면: 21. 1위가 바뀌었어요

## 다른 담당에게 받는 것

A의 공통 버튼과 카드, C의 AI API, D의 방 API. 없으면 `src/shared/mock.ts`로 만든다.
