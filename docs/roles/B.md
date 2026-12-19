# B: 방과 랭킹

## 고칠 수 있는 파일

`src/app/room/`, `src/components/room/`, `src/lib/match/`

## 맡은 화면 (번호는 와이어프레임 기준)

18. 방 만들기 `/room/new`
19. 단톡방 링크로 들어옴 `/room/[code]` (아직 들어오지 않은 사람)
20. 3명이 모이면 열려요 `/room/[code]` (3명 미만)
22. 케미 순위판 `/room/[code]` (3명 이상)

## 할 일

- `src/lib/match/`에 `matchPair(a: SajuResult, b: SajuResult): MatchResult`를 만든다. 순서를 바꿔도 같은 결과가 나오는 순수 함수로 만든다.
- 커플 이름 15개는 `docs/wireframe.html`의 `const P=`에 있다.
- `/room/new`는 `sessionStorage`의 `joinInput`을 읽어 `POST /api/rooms`를 부른다. 값이 없으면 `/start`로 보낸다.
- `/room/[code]`는 `GET /api/rooms/코드`를 3초마다 다시 부른다.
- `/room/demo`는 항상 `mockRoom`을 보여주고 “데모”라고 표시한다.
- 시간이 남으면: 21. 1위가 바뀌었어요

## 다른 담당에게 받는 것

D의 방 API. 없으면 `mockRoom`으로 만든다.
