# 역할 나누기

| 역할 | 이름 | 맡은 일 | 화면 |
|---|---|---|---|
| A 프론트 1 | 민서 | 입구, 공유, 공통 디자인 | 1, 2, 3, 4, 6 |
| B 프론트 2 | 최호 | 방, 랭킹, AI 데이트 화면 | 9, 18, 19, 20, 22, 23 |
| C 백엔드 1 | 재원 | 사주와 궁합 계산, AI 생성 | 없음 |
| D 백엔드 2 | 종태 | DB, 방 API, 배포 | 없음 |

프론트와 백엔드는 `src/shared/types.ts`의 약속으로만 이어진다. 프론트는 가짜 데이터로 먼저 만들고, **14:00에 첫 연결**을 한다.

파일 담당은 [team-owners.json](../team-owners.json), 자세한 할 일은 [roles](roles) 폴더에 있다.

브랜치와 합치는 방법은 [GIT.md](GIT.md)에 있다. 역할을 바꾸려면 종태가 `team-owners.json`의 `branches`와 이 표, `AGENTS.md`의 표를 함께 고친다.

## 처음 한 번

| 이름 | 브랜치 |
|---|---|
| 민서 | `minseo` |
| 최호 | `choiho` |
| 재원 | `jaewon` |
| 종태 | `jongtae` |

```bash
git clone https://github.com/jonghackathon/yappthon.git
cd yappthon
npm install
git switch minseo   # 내 이름으로 바꾼다
```

## AI에게 처음 보낼 말

> 나는 민서야. AGENTS.md와 docs/GIT.md, 내 역할 문서를 읽고, 내가 맡은 일과 고칠 수 있는 파일을 먼저 요약해줘. 내 담당이 아닌 파일은 절대 고치지 마. 프론트면 가짜 데이터로 첫 화면부터, 백엔드면 할 일의 첫 번째부터 시작해줘.

## 본선 화면

11개 화면이 끝까지 이어진 뒤에 나눈다. 휴대폰 화면(24~28)은 B, 큰 화면은 A, 자리 API와 순위 계산은 D와 C가 맡는다. 담당 표도 그때 고친다.
