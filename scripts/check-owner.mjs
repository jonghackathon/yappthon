// 커밋하려는 파일이 내 담당인지 확인한다. 담당 표는 team-owners.json 하나만 고친다.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

// 충돌을 해결한 병합 커밋에는 다른 담당의 파일이 들어 있는 것이 정상이다.
if (existsSync(git("rev-parse", "--git-path", "MERGE_HEAD").trim())) process.exit(0);

const owners = JSON.parse(readFileSync("team-owners.json", "utf8"));
const role = existsSync(".team-role") ? readFileSync(".team-role", "utf8").trim().toUpperCase() : "";
if (!owners[role]) {
  console.error("내 역할이 없습니다. .team-role 파일에 A, B, C, D 중 하나를 적어 주세요.");
  process.exit(1);
}

// 폴더는 /로 끝난다. 표에 없는 파일은 모두 공통 파일이고 D가 맡는다.
const ownerOf = (file) =>
  Object.keys(owners).find((r) =>
    owners[r].some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p)),
  ) ?? "D";

const blocked = git("diff", "--cached", "--name-only", "--no-renames", "-z")
  .split("\0")
  .filter(Boolean)
  .filter((file) => ownerOf(file) !== role);

if (blocked.length) {
  console.error(`커밋을 막았습니다. ${role} 담당이 아닌 파일이 있습니다.`);
  for (const file of blocked) console.error(`  ${ownerOf(file)} 담당: ${file}`);
  console.error("내 파일만 다시 올리고, 필요한 변경은 담당자에게 말로 부탁하세요.");
  process.exit(1);
}
