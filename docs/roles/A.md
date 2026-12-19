# A: 민서, 프론트엔드 1 (입구, 공유, 공통 디자인)

## 고칠 수 있는 파일

`src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/start/`, `src/app/share/`, `src/components/start/`, `src/components/share/`, `src/components/ui/`, `public/`

## 맡은 화면 (번호는 와이어프레임 기준)

1. 시작 `/`
2. 생일 입력 `/start`
3. 솔로 사유 진단서 (같은 주소 안에서 다음 단계)
4. 처량한 계획 (같은 주소 안에서 다음 단계)
6. 스토리에 올리기 `/share/[code]`

## 할 일

- 가장 먼저 공통 색, 글꼴, 버튼, 카드를 `src/components/ui/`에 만들고 바로 합친다. B가 기다린다.
- 진단서는 `POST /api/saju` 결과로 보여준다.
- `/start`로 바로 오면 마지막에 `JoinInput`을 `sessionStorage`의 `joinInput`에 저장하고 `/room/new`로 보낸다.
- `/start?room=코드`로 오면 `POST /api/rooms/코드/members`를 부르고 `/room/코드`로 보낸다.
- 만 19세 이상 확인을 받는다.
- 공유 카드는 친구 이름 없이 커플 이름만 넣는다.

## 다른 담당에게 받는 것

C의 사주 API, D의 입장 API. 없으면 고정 값으로 화면을 만들고 `/room/demo`로 보낸다.
