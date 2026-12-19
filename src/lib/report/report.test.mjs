// 실행: node --experimental-strip-types src/lib/report/report.test.mjs (Node 22.6 이상)
import assert from "node:assert/strict";
import { dayPillarPoints, strength, tenGod } from "./manse.ts";
import { fillNames, parseReportText } from "./prompt.ts";

const person = (nickname, dayPillar, counts) => ({
  member: { id: nickname, nickname, element: "snow" },
  dayPillar,
  counts: { tree: 0, fire: 0, cookie: 0, bell: 0, snow: 0, ...counts },
});

// 십성: 상대가 나에게 어떤 존재인지. 널리 쓰는 표와 같아야 한다.
const god = (me, other) => tenGod(person("나", me), person("너", other)).name;
assert.equal(god("임신", "병인"), "편재"); // 양수가 양화를 이긴다
assert.equal(god("임신", "정해"), "정재"); // 양수가 음화를 이긴다
assert.equal(god("정해", "임신"), "정관"); // 양수가 음화를 누른다
assert.equal(god("병인", "임신"), "편관");
assert.equal(god("갑자", "계묘"), "정인"); // 음수가 양목을 낳는다
assert.equal(god("갑자", "임신"), "편인");
assert.equal(god("갑자", "병인"), "식신"); // 양목이 양화를 낳는다
assert.equal(god("갑자", "정해"), "상관");
assert.equal(god("갑자", "갑오"), "비견");
assert.equal(god("갑자", "을축"), "겁재");

// 신강과 신약: 나와 같은 기운, 나를 낳는 기운의 비율
assert.equal(strength(person("a", "임신", { snow: 3, bell: 1, tree: 1, cookie: 1 })), "strong");
assert.equal(strength(person("a", "임신", { snow: 1, fire: 3, cookie: 2 })), "weak");
assert.equal(strength(person("a", "임신", { snow: 2, fire: 2, cookie: 2 })), "even");

// 일주로 찾는 근거
const titles = (a, b) => {
  const { strong, extra } = dayPillarPoints(a, b);
  return [...strong, ...extra].map((p) => p.title);
};
const A = person("{A}", "임오", { snow: 3, fire: 1, bell: 1, tree: 1 });
const B = person("{B}", "정해", { fire: 3, tree: 2, snow: 1 });
const found = titles(A, B);
assert.ok(found.includes("처음 봐도 끌리는 사이")); // 정임 천간합
assert.ok(found.includes("{A}님의 짝 자리에 {B}님이 있어요")); // 임오의 오(화)와 정화
assert.ok(found.includes("{B}님의 짝 자리에 {A}님이 있어요")); // 정해의 해(수)와 임수
assert.ok(found.includes("음양이 맞물려요"));
assert.ok(titles(person("a", "갑자", {}), person("b", "병오", {})).includes("하루 리듬이 달라요")); // 자오충
assert.ok(titles(person("a", "갑자", {}), person("b", "기축", {})).includes("속마음이 잘 맞아요")); // 자축합
assert.ok(titles(person("a", "갑자", {}), person("b", "병진", {})).includes("같은 방향을 보는 사이")); // 신자진
assert.ok(titles(person("a", "갑자", {}), person("b", "신미", {})).includes("좋다가도 서운해지기 쉬워요")); // 자미 원진

// AI 답 검사
const point = (tone) => ({ tone, title: "제목", body: "본문이에요." });
const ok = { headline: "{A}님과 {B}님", points: [point("good"), point("good"), point("care")], tip: "코코아를 마셔요." };
assert.deepEqual(parseReportText(JSON.stringify(ok)), ok);
assert.deepEqual(parseReportText("```json\n" + JSON.stringify(ok) + "\n```"), ok);
assert.equal(parseReportText("JSON이 아니에요"), null);
assert.equal(parseReportText(JSON.stringify({ ...ok, points: [point("good")] })), null); // 3개 미만
assert.equal(parseReportText(JSON.stringify({ ...ok, points: [point("bad"), point("good"), point("good")] })), null);
assert.equal(parseReportText(JSON.stringify({ ...ok, tip: "https://example.com 에서 봐요" })), null); // 링크
assert.equal(fillNames(ok, "지수", "도윤").headline, "지수님과 도윤님");

console.log("결과지 검사 통과");
