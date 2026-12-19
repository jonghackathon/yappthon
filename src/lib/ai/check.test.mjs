// 실행: node --experimental-strip-types src/lib/ai/check.test.mjs
import assert from "node:assert/strict";
import { parseDate, parseMission } from "./check.ts";
import { preparedDate, preparedMission } from "./prepared.ts";

const m = (id, nickname, element) => ({ id, nickname, element });
const pair = {
  pairId: "p1",
  a: m("1", "지수", "snow"),
  b: m("2", "도윤", "fire"),
  score: 94,
  coupleName: "온천 커플",
  goodReason: "g",
  badReason: "b",
};
const line = (speaker, text, fromPlan = false) => ({ speaker, text, fromPlan });
const good = {
  good: [line("b", "이브에 뭐 해요?"), line("a", "귤 까면서 영화요.", true)],
  fight: [line("b", "솔직하게요!"), line("a", "좋았어요.")],
  santaComment: "조금만 더 말해줘요.",
};
const json = (v) => JSON.stringify(v);
const plans = { a: "귤", b: "박스" };
const none = { a: "", b: "" };

// 통과하고, 약속에 없는 키(pair 포함)는 버린다
assert.deepEqual(parseDate(json({ ...good, pair: "x", extra: 1 }), plans), good);
// 앞뒤 설명과 코드 블록 표시를 견딘다
assert.deepEqual(parseDate("답이에요\n```json\n" + json(good) + "\n```", plans), good);
// 계획을 안 적은 사람의 fromPlan은 false가 된다
assert.equal(parseDate(json(good), { a: "", b: "박스" }).good[1].fromPlan, false);
// 거절하는 답
const bad = [
  "JSON 아님",
  json({ ...good, good: [line("a", "한 줄")] }),
  json({ ...good, good: Array(5).fill(line("a", "줄")) }),
  json({ ...good, fight: [line("c", "x"), line("a", "y")] }),
  json({ ...good, good: [line("a", "가".repeat(61)), line("b", "y")] }),
  json({ ...good, good: [line("a", ""), line("b", "y")] }),
  json({ ...good, good: [{ speaker: "a", text: "x" }, line("b", "y")] }),
  json({ ...good, good: [null, line("b", "y")] }),
  json({ ...good, santaComment: "가".repeat(81) }),
  json({ ...good, santaComment: 3 }),
  "null",
  "",
  json({ ...good, santaComment: "여기로 와요 https://x.example" }),
  json({ ...good, santaComment: "WWW.x.example 구경해요" }),
];
for (const raw of bad) assert.equal(parseDate(raw, plans), null, raw);

const mission = { title: "귤 한 박스 나눠 까기", reason: "이미 답이 나왔네요.", shareText: "영화 뭐 볼지 정해." };
assert.deepEqual(parseMission(json({ ...mission, pair: "x" })), mission);
assert.equal(parseMission(json({ ...mission, title: "가".repeat(31) })), null);
assert.equal(parseMission(json({ ...mission, reason: "가".repeat(121) })), null);
assert.equal(parseMission(json({ ...mission, shareText: "" })), null);
assert.equal(parseMission(json({ title: "x" })), null);

// 준비된 문장: 15개 이름 모두, 그리고 모르는 이름도 같은 검사를 통과한다
const E = ["tree", "fire", "cookie", "bell", "snow"];
const NAMES = {
  "tree-tree": "숲속 커플", "tree-fire": "모닥불 커플", "tree-cookie": "오너먼트 커플",
  "tree-bell": "트리 꼭대기 커플", "tree-snow": "화이트 크리스마스 커플", "fire-fire": "캠프파이어 커플",
  "fire-cookie": "갓 구운 커플", "fire-bell": "대장간 커플", "fire-snow": "온천 커플",
  "cookie-cookie": "과자집 커플", "cookie-bell": "간식시간 커플", "cookie-snow": "슈거파우더 커플",
  "bell-bell": "캐럴 커플", "bell-snow": "눈썰매 커플", "snow-snow": "눈사람 커플",
};
const text = (scene) => {
  const rest = { ...scene };
  delete rest.pair;
  return rest;
};
const seen = new Set();
for (let i = 0; i < 5; i++)
  for (let j = i; j < 5; j++)
    for (const [x, y] of [[E[i], E[j]], [E[j], E[i]]]) {
      const p = { ...pair, a: m("1", "가나닉", x), b: m("2", "다라닉", y), coupleName: NAMES[`${E[i]}-${E[j]}`] };
      const d = preparedDate(p);
      const s = preparedMission(p);
      assert.equal(d.pair, p);
      assert.equal(s.pair, p);
      assert.deepEqual(parseDate(json(d), none), text(d), p.coupleName);
      assert.deepEqual(parseMission(json(s)), text(s), p.coupleName);
      // 닉네임이 들어가지 않는다
      assert.ok(!json({ ...d, ...s, pair: 0 }).match(/가나닉|다라닉/), p.coupleName);
      // 두 사람이 모두 말한다
      assert.deepEqual(new Set([...d.good, ...d.fight].map((l) => l.speaker)), new Set(["a", "b"]), p.coupleName);
      if (x !== y) seen.add(json(d.good.map((l) => l.text)));
    }
// 사물이 다른 10쌍은 서로 다른 대화를 가진다
assert.equal(seen.size, 10);
// 순서를 바꿔도 같은 대사를 같은 사물이 말한다
const p2 = { ...pair, a: pair.b, b: pair.a };
const bySpeaker = (p) => preparedDate(p).good.map((l) => [l.speaker === "a" ? p.a.element : p.b.element, l.text]);
assert.deepEqual(bySpeaker(pair), bySpeaker(p2));
// 모르는 커플 이름도 오류 없이 기본 세트
const odd = { ...pair, coupleName: "없는 커플" };
assert.deepEqual(parseDate(json(preparedDate(odd)), none), text(preparedDate(odd)));
assert.deepEqual(parseMission(json(preparedMission(odd))), text(preparedMission(odd)));

console.log("check.test OK");
