# 얍커톤 프로젝트

2026 YAPP x goorm AI 해커톤 팀 작업 저장소. 제출 마감은 **12월 19일 17:00**.

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase · Vercel

**먼저 [사이트 구조](docs/structure.html)와 [API 약속](docs/API.md)을 읽는다.** 담당 파일은 따로 없다. 누구나 어느 파일이든 고칠 수 있다.

## 시작하기

Node.js 20.9 이상이 필요하다.

```bash
npm install
git switch minseo             # 내 이름 브랜치: minseo, choiho, jaewon, jongtae
cp .env.example .env.local   # 값은 팀 채팅에서 직접 전달
npm run dev                  # http://localhost:3000
```

연결 확인: http://localhost:3000/api/health

## 폴더

| 위치 | 내용 |
|---|---|
| `src/app` | 화면 |
| `src/app/api` | 서버 API |
| `src/lib` | 사주 계산(`manse`, `saju`, `match`), 결과지(`report`), DB(`db`) |
| `supabase/schema.sql` | DB 테이블. Supabase SQL Editor에서 실행 |
| `docs` | 기획, AI 활용 보고서 초안 |
| `ai-history` | 각자의 AI 대화 기록 (커밋되지 않음) |

## 같이 작업하는 규칙

1. 내 이름 브랜치에서 작업하고 `develop`으로 PR을 올린다. 순서는 [GIT.md](docs/GIT.md)를 따른다.
2. 한 화면은 한 사람이 맡는다. 같은 파일을 동시에 고치지 않는다.
3. `npm run build`가 되는지 보고 PR을 올린다. 합치는 일은 종태가 맡는다.
4. 16:00부터는 기능을 추가하지 않고 오류만 고친다.
5. DB는 서버 API로만 접근한다. 모든 테이블에 RLS를 켠다.

## 배포

- Vercel에 이 저장소를 연결하고 `.env.example`의 값을 환경 변수로 넣는다. `main`에 합치면 배포된다.
- Vercel 무료 요금제는 비공개 저장소에서 계정 주인이 아닌 사람의 커밋을 배포하지 않는다.
- Deployment Protection이 Production까지 막고 있지 않은지 확인한다.

## 제출물

- [ ] 조번호, 조원 이름
- [ ] 누구나 열리는 **Production URL** (시크릿 창과 다른 폰으로 확인)
- [ ] AI 활용 보고서 PDF 1페이지 이내
- [ ] 조원 4명의 AI 대화 기록 ZIP, 10MB 이하 (API 키와 개인정보 제거)
