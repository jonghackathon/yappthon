# 브랜치와 합치기

```text
minseo ─┐
choiho ─┤
jaewon ─┼─ PR ─▶ develop ─ PR ─▶ main (실제 배포)
jongtae ┘       (함께 확인)
```

- 각자 자기 이름 브랜치 하나만 쓴다.
- `develop`은 네 명의 작업을 모아 확인하는 곳이다.
- `main`은 심사위원이 보는 주소로 배포된다. 항상 잘 되는 상태여야 한다.
- **rebase는 쓰지 않는다.** 이미 올린 커밋이 바뀌어 강제 푸시가 필요해지고, 작업이 사라질 수 있다.

## 모두: 최신으로 맞추기

새 작업을 시작할 때, PR을 올리기 전, 종태가 합쳤다고 알렸을 때 한다.

1. `git status`로 저장하지 않은 작업을 확인하고, 내 파일이면 먼저 커밋한다.
2. 최신 `develop`을 내 브랜치에 합친다.

```bash
git fetch origin
git merge origin/develop
```

3. `package-lock.json`이 바뀌었으면 `npm install`을 한다.

## 모두: 올리기

화면이나 API 하나가 되면 바로 올린다. 한 시간 넘게 들고 있지 않는다.

1. 최신으로 맞춘다.
2. `npm run lint`와 `npm run build`를 확인한다.
3. 내 파일만 골라 커밋하고 올린다.

```bash
git push origin HEAD
gh pr create --base develop --fill
```

4. PR에 바뀐 점, 확인한 방법, 다른 사람이 알아야 할 점을 한 줄씩 쓴다.

이미 열린 PR이 있으면 새로 만들지 않는다. 같은 브랜치에 올리면 자동으로 더해진다.

## 충돌이 났을 때

| 충돌한 파일 | 하는 일 |
|---|---|
| 대부분의 파일 | 양쪽 내용을 읽고 합친 뒤 빌드를 확인한다. 남이 고친 부분을 지우지 않는다 |
| 잘 모르는 남의 코드 | `develop` 쪽을 그대로 쓴다: `git checkout --theirs -- 파일` |
| `package-lock.json` | `develop` 쪽을 쓰고 `npm install`을 다시 한다 |
| `src/shared/types.ts` | 멈추고 종태에게 묻는다 |

파일을 정리한 뒤 `git add 파일`, `git commit --no-edit`을 한다. 잘 모르겠으면 `git merge --abort`로 되돌리고 사용자에게 알린다.

`--theirs`는 내 브랜치에 `develop`을 **merge**할 때만 `develop` 쪽을 뜻한다.

## 종태: develop에 합치기

종태의 AI는 “합쳐줘”라는 말을 들으면 아래 순서로 한다.

1. 열린 PR을 모두 본다: `gh pr list --base develop`
2. PR마다 바뀐 파일과 검사 결과를 본다: `gh pr diff 번호 --name-only`, `gh pr checks 번호`
3. 같은 파일을 두 PR이 고쳤는지, `src/shared/types.ts`의 약속과 맞는지 확인한다.
4. 문제가 있으면 합치지 않고, 올린 사람에게 보낼 말을 써준다. 급하면 직접 고쳐도 되지만 올린 사람에게 알린다.
5. 남이 기다리는 것부터 **하나씩** 합친다. 공통 약속과 패키지 → 공통 디자인 → 계산과 API → 화면

```bash
gh pr merge 번호 --merge
```

`--squash`, `--rebase`, `--delete-branch`는 쓰지 않는다. 이름 브랜치를 계속 쓰기 때문에 같은 충돌이 반복되거나 브랜치가 지워진다.

6. 하나 합칠 때마다 최신 `develop`에서 빌드를 확인한다. 깨지면 다음 PR을 합치지 않는다.
7. 모두 합치면 팀에 알린다: “develop 합쳤어요. 최신으로 맞춰주세요.”

## 종태: main에 배포하기

`develop`에서 처음부터 끝까지 눌러본 뒤 배포한다. 14:00, 15:30, 16:15를 목표로 한다.

```bash
gh pr create --base main --head develop --title "배포" --body "develop 확인 완료"
gh pr merge develop --merge
```

배포한 뒤 다른 폰과 시크릿 창에서 주소를 연다. 문제가 생기면 Vercel에서 이전 배포로 되돌리고 `develop`에서 고친다.

16:00부터는 오류 수정만 합친다.

## 자동 검사

- PR을 올리면 GitHub에서 lint와 빌드를 확인한다. 빨간 표시가 있으면 합치지 않는다.
- `main`에는 `develop`만 합칠 수 있다.
