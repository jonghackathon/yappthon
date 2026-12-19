# AI 작업 규칙

이 저장소는 네 명이 각자 AI로 동시에 작업한다. **다른 사람의 담당 파일을 고치지 않는 것이 가장 중요한 규칙이다.**

## 작업을 시작할 때

1. `git branch --show-current`로 브랜치를 확인한다. 브랜치 이름이 곧 담당자다.

   | 브랜치 | 이름 | 역할 |
   |---|---|---|
   | `minseo` | 민서 | A 프론트 1 |
   | `choiho` | 최호 | B 프론트 2 |
   | `jaewon` | 재원 | C 백엔드 1 |
   | `jongtae` | 종태 | D 백엔드 2, 합치기 |

   표에 없는 브랜치(`main`, `develop` 포함)면 파일을 고치지 말고, 누구인지 묻고 그 사람의 브랜치로 옮긴다.
2. `docs/roles/<역할>.md`를 읽는다. 할 일과 고칠 수 있는 파일이 있다.
3. `docs/GIT.md`의 “최신으로 맞추기”를 먼저 한다.
4. `src/shared/types.ts`를 읽는다. 데이터 모양은 이 약속을 그대로 따른다.
5. 화면은 `docs/wireframe.html`의 같은 번호 화면을 참고한다. 파일이 크니 화면 이름으로 검색한다.

## 지킬 것

- `team-owners.json`에서 내 역할에 있는 파일만 만들고, 고치고, 지운다. 표에 없는 파일은 모두 D 담당이다.
- 다른 담당 파일은 읽기만 한다. 오류나 개선할 점을 발견해도 고치지 않는다.
- 다른 담당의 변경이 필요하면 작업을 멈추고, 사용자가 담당자에게 그대로 보낼 수 있는 짧은 문장을 써준다.
- 다른 담당의 기능이 아직 없으면 대신 만들지 않는다. `src/shared/mock.ts`로 내 화면부터 만든다.
- A와 B는 프론트엔드, C와 D는 백엔드다. 프론트는 API 코드를, 백엔드는 화면 코드를 만들지 않는다.
- 프론트는 `/api/...`로만 데이터를 받는다. `src/lib/`을 직접 불러오지 않는다.
- 공통 디자인은 A만, 패키지 설치와 `package.json`, 설정 파일은 D만 바꾼다.
- 사용자가 다른 담당의 일을 시키면 담당자가 누구인지 먼저 알리고, 내 범위에서 할 수 있는 만큼만 한다.
- 전체 포맷 정리, 폴더 이동, 이름 일괄 변경을 하지 않는다.

## Git

자세한 순서는 `docs/GIT.md`를 따른다. 커밋, 올리기, 합치기를 하기 전에 반드시 읽는다.

- 내 이름 브랜치에서만 작업한다. 새 브랜치를 만들지 않는다.
- 내 브랜치 → `develop` → `main` 순서로만 합친다. `develop`과 `main`에 직접 커밋하거나 푸시하지 않는다.
- `develop`을 가져올 때는 merge만 쓴다. rebase, squash, 강제 푸시, `git reset --hard`를 쓰지 않는다.
- `git add .`을 쓰지 않고 내 파일만 골라 올린다.
- 커밋이 막히면 `--no-verify`로 건너뛰거나 `team-owners.json`을 바꾸지 않는다.
- 다른 담당 파일에서 충돌이 나면 `develop` 쪽을 그대로 쓴다. 내용을 섞거나 새로 쓰지 않는다.
- PR을 `develop`에 합치는 일과 `main` 배포는 종태만 한다.

## 제품 규칙

- 생일은 POST 본문으로만 보낸다. 주소, 로그, API 응답, AI 요청에 넣지 않는다.
- 사주와 점수는 코드가 계산한다. AI는 대화와 미션 문장만 쓴다.
- API 키는 서버에서만 쓴다. `NEXT_PUBLIC_`을 붙이지 않는다.
- 순위는 3위까지만 보여준다. 꼴찌와 낮은 점수는 보여주지 않는다.
- 문구는 짧은 존댓말로 쓴다. 모바일 375px을 기준으로 만든다.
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
