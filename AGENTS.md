# AI 작업 규칙

네 명이 각자 AI로 동시에 작업한다. 담당 파일은 따로 없다. 누구나 어느 파일이든 고칠 수 있다.
대신 같은 파일을 동시에 크게 고치면 충돌이 나니, 큰 변경은 팀 채팅에 한 줄 알리고 시작한다.

## 작업을 시작할 때

1. `git branch --show-current`로 브랜치를 확인한다. 각자 이름 브랜치(`minseo`, `choiho`, `jaewon`, `jongtae`)에서 작업한다. `main`, `develop`이면 파일을 고치지 말고 누구인지 물어 그 사람의 브랜치로 옮긴다.
2. `docs/GIT.md`의 “최신으로 맞추기”를 먼저 한다.
3. `docs/structure.html`에서 사이트 흐름을, `docs/API.md`에서 API 약속을 본다.
4. `src/shared/types.ts`를 읽는다. 데이터 모양은 이 약속을 그대로 따른다. 바꾸면 팀에 알린다.
5. 화면은 `docs/wireframe.html`의 같은 번호 화면을 참고한다. 파일이 크니 화면 이름으로 검색한다.

## 지킬 것

- 다른 사람이 만든 기능이 아직 없으면 `src/shared/mock.ts`의 가짜 데이터나 `demo` 코드로 먼저 만든다.
- 화면은 `/api/...`로만 데이터를 받는다. 화면 코드에서 `src/lib/`을 직접 불러오지 않는다.
- 패키지를 설치하면 `package.json`과 `package-lock.json`을 같이 올리고 팀에 `npm install`을 알린다.
- 전체 포맷 정리, 폴더 이동, 이름 일괄 변경을 하지 않는다.

## Git

자세한 순서는 `docs/GIT.md`를 따른다. 커밋, 올리기, 합치기를 하기 전에 읽는다.

- 내 이름 브랜치 → `develop` → `main` 순서로만 합친다. `develop`과 `main`에 직접 커밋하거나 푸시하지 않는다.
- `develop`을 가져올 때는 merge만 쓴다. rebase, squash, 강제 푸시, `git reset --hard`를 쓰지 않는다.
- `git add .`을 쓰지 않고 내가 바꾼 파일만 골라 올린다.
- 충돌이 나면 양쪽 내용을 읽고 합친 뒤 빌드를 확인한다. 모르겠으면 `git merge --abort`하고 사용자에게 알린다.
- PR을 `develop`에 합치는 일과 `main` 배포는 종태가 한다.

## 제품 규칙

- 생일은 POST 본문으로만 보낸다. 주소, 로그, DB, API 응답, AI 요청에 넣지 않는다.
- 사주, 점수, 궁합의 근거는 코드가 계산한다. AI는 대화, 미션, 결과지 문장만 쓴다.
- AI에는 이름 대신 `{A}`, `{B}`를 보낸다. 생일과 사주 기둥 글자는 보내지 않는다. AI가 실패하면 미리 만든 문장을 보여준다.
- API 키는 서버에서만 쓴다. `NEXT_PUBLIC_`을 붙이지 않는다.
- 트리는 걸린 사람 전원의 순위, 이름, 결과지를 누구에게나 보여준다.
- 단톡방 방은 순위를 3위까지만 보여준다. 꼴찌와 낮은 점수는 본인에게만 보인다.
- 문구는 짧은 존댓말로 쓴다. 모바일 375px을 기준으로 만든다. “재미로 보는 궁합”이라고 쓴다.
- 끝내기 전에 `npm run lint`와 `npm run build`를 확인한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
