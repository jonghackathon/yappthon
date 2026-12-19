# D: 데이터, 공유, 배포

## 고칠 수 있는 파일

A, B, C 담당을 뺀 모든 파일 (`src/shared/`, `src/app/api/rooms/`, `src/app/share/`, `src/components/ui/`, `src/lib/db/`, `package.json`, 설정과 문서)

## 맡은 화면 (번호는 와이어프레임 기준)

6. 스토리에 올리기 `/share/[code]`

## 할 일

- Supabase 테이블, 방 API, 공통 디자인, 패키지, Vercel 배포를 맡는다. SQL은 `supabase/schema.sql`에 둔다.
- 먼저 할 일: 빈 화면 배포, 공통 버튼과 색, 방 API 순서로 한다.
- `POST /api/rooms` 요청 `{ name, member: JoinInput }`, 응답 `{ code }`
- `POST /api/rooms/[code]/members` 요청 `JoinInput`, 응답 `{ memberId }`
- `GET /api/rooms/[code]` 응답 `RoomView`
- 본인 확인용 토큰은 방마다 HttpOnly 쿠키로 저장한다.
- 생일은 사주 계산에만 쓰고 저장하지 않는다. 사주 결과만 저장한다.
- C가 쓸 1위 짝과 계획 조회, AI 결과 저장 함수를 `src/lib/db/`에 만든다.
- 모든 테이블에 RLS를 켠다. AI 호출 횟수도 제한한다.
- 공통 버튼과 카드는 `src/components/ui/`에 둔다.
- 공유 카드에는 친구 이름 없이 커플 이름만 넣는다.

## 다른 담당에게 받는 것

A의 `calculateSaju`, B의 `matchPair`. 없으면 고정 값으로 API부터 만든다.
