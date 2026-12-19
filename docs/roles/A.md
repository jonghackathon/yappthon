# A: 입구와 사주

## 고칠 수 있는 파일

`src/app/page.tsx`, `src/app/start/`, `src/components/start/`, `src/lib/saju/`

## 맡은 화면 (번호는 와이어프레임 기준)

1. 시작 `/`
2. 생일 입력 `/start`
3. 솔로 사유 진단서 (같은 주소 안에서 다음 단계)
4. 처량한 계획 (같은 주소 안에서 다음 단계)

## 할 일

- `src/lib/saju/`에 `calculateSaju(birth: BirthInput): SajuResult`를 만든다. 화면과 서버에서 모두 쓸 수 있는 순수 함수로 만든다.
- 만세력 사이트 결과와 5개 이상 비교한다. 1998-11-21(시간 모름)은 트리 1, 벽난로 0, 쿠키 1, 종 1, 눈 3이고 내 사물은 눈이다.
- `/start`로 바로 오면 마지막에 `JoinInput`을 `sessionStorage`의 `joinInput`에 저장하고 `/room/new`로 보낸다.
- `/start?room=코드`로 오면 `POST /api/rooms/코드/members`를 부르고 `/room/코드`로 보낸다.
- 만 19세 이상 확인을 받는다.

## 다른 담당에게 받는 것

D의 입장 API. 없으면 저장 직전까지 만들고 `/room/demo`로 보낸다.
