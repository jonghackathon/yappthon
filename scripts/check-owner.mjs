// 내 담당이 아닌 파일이 섞였는지 확인한다. 담당 표는 team-owners.json 하나만 고친다.
//   커밋할 때: node scripts/check-owner.mjs
//   PR에서:    node scripts/check-owner.mjs <기준 커밋> <PR 커밋> <브랜치 이름>
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const stop = (...lines) => {
  console.error(lines.join("\n"));
  process.exit(1);
};

const [base, head, prBranch] = process.argv.slice(2);

// develop을 내 브랜치에 합칠 때는 다른 담당의 파일이 들어오는 것이 정상이다. PR에서 다시 검사한다.
if (!base && existsSync(git("rev-parse", "--git-path", "MERGE_HEAD").trim())) process.exit(0);

const { branches, files } = JSON.parse(readFileSync("team-owners.json", "utf8"));
const branch = prBranch ?? git("branch", "--show-current").trim();
const role = Object.hasOwn(branches, branch) ? branches[branch] : null;
if (!role) {
  stop(
    `"${branch}" 브랜치에서는 작업할 수 없습니다.`,
    `내 이름 브랜치로 옮겨 주세요: ${Object.keys(branches).join(", ")}`,
  );
}

// 폴더는 /로 끝난다. 표에 없는 파일은 모두 공통 파일이고 D가 맡는다.
const ownerOf = (file) =>
  Object.keys(files).find((r) =>
    files[r].some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p)),
  ) ?? "D";
const nameOf = (r) => Object.keys(branches).find((name) => branches[name] === r);

const changed = base
  ? git("diff", "--name-only", "--no-renames", "-z", `${base}...${head}`)
  : git("diff", "--cached", "--name-only", "--no-renames", "-z");
const blocked = changed
  .split("\0")
  .filter(Boolean)
  .filter((file) => ownerOf(file) !== role);

if (blocked.length) {
  stop(
    `막았습니다. ${branch}(${role}) 담당이 아닌 파일이 있습니다.`,
    ...blocked.map((file) => `  ${nameOf(ownerOf(file))}(${ownerOf(file)}) 담당: ${file}`),
    "내 파일만 올리고, 필요한 변경은 담당자에게 말로 부탁하세요.",
  );
}
