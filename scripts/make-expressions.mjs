// 캐릭터 6종 x 표정 5개를 public/assets/expr/<캐릭터>-<표정>.svg로 만든다.
// public/assets의 원본 SVG에서 얼굴(눈, 볼, 입)만 갈아 끼운다. 원본을 고치면 다시 돌린다.
// 실행: node scripts/make-expressions.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const INK = "#3a1420";
const BLUSH = "#ff8fa0";

// docs/characters/README.md의 표정 5칸과 같은 순서: 기본, 뿌듯, 부끄, 놀람, 삐짐
const EXPRESSIONS = ["base", "proud", "shy", "surprised", "sulky"];

// cx·cy는 두 눈 사이 가운데, dx는 눈 간격의 절반, mouthDy는 눈에서 입까지 거리.
const CHARACTERS = {
  tree: { cx: 60, cy: 80 },
  fire: { cx: 60, cy: 91 },
  cookie: { cx: 59, cy: 38 },
  bell: { cx: 60, cy: 68 },
  snow: { cx: 60, cy: 66 },
  santa: { cx: 60, cy: 61, dx: 10, mouthDy: 17, blush: false },
};

function face(expression, { cx, cy, dx = 9, mouthDy = 6, blush = true }) {
  const my = cy + mouthDy;
  const eyes = (rx, ry) =>
    `<g fill="${INK}"><ellipse cx="${cx - dx}" cy="${cy}" rx="${rx}" ry="${ry}"/><ellipse cx="${cx + dx}" cy="${cy}" rx="${rx}" ry="${ry}"/></g>`;
  const cheeks = (rx, ry, opacity) =>
    blush
      ? `<g fill="${BLUSH}" opacity="${opacity}"><ellipse cx="${cx - dx - 8}" cy="${cy + 7}" rx="${rx}" ry="${ry}"/><ellipse cx="${cx + dx + 8}" cy="${cy + 7}" rx="${rx}" ry="${ry}"/></g>`
      : "";
  const line = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;

  switch (expression) {
    case "proud": // 웃는 눈, 벌린 입
      return (
        line(`M${cx - dx - 3.5} ${cy + 1.5}q3.5-6 7 0M${cx + dx - 3.5} ${cy + 1.5}q3.5-6 7 0`) +
        cheeks(4.5, 3, 0.75) +
        `<path d="M${cx - 6} ${my}h12a6 6.500 0 0 1-12 0z" fill="${INK}"/><ellipse cx="${cx}" cy="${my + 4.5}" rx="3" ry="1.800" fill="${BLUSH}"/>`
      );
    case "shy": // 작은 눈, 크고 진한 볼, 물결 입
      return eyes(2.4, 3.2) + cheeks(6, 3.8, 1) + line(`M${cx - 5} ${my + 2}q2.500-3.500 5 0t5 0`);
    case "surprised": // 큰 눈, 동그란 입
      return eyes(3.4, 4.6) + cheeks(4.5, 3, 0.75) + `<ellipse cx="${cx}" cy="${my + 3}" rx="2.600" ry="3.200" fill="${INK}"/>`;
    case "sulky": // 감은 눈과 찡그린 눈썹, 아래로 처진 입
      return (
        line(
          `M${cx - dx - 4} ${cy - 3.5}l8 2.500M${cx - dx - 4} ${cy + 1.5}h8M${cx + dx + 4} ${cy - 3.5}l-8 2.500M${cx + dx - 4} ${cy + 1.5}h8`,
        ) +
        cheeks(4.5, 3, 0.75) +
        line(`M${cx - 4.5} ${my + 4}q4.500-5 9 0`)
      );
    default:
      return eyes(2.8, 3.8) + cheeks(4.5, 3, 0.75) + line(`M${cx - 5} ${my}q5 6 10 0`);
  }
}

function swapFace(name, svg, newFace) {
  const eyes = /<g fill="#3a1420">.*?<\/g>/;
  const blush = /<g fill="#ff8fa0" opacity="\.75">.*?<\/g>/;
  const mouth = /<path d="M\d+ \d+q\d+ 6 \d+ 0"[^>]*\/>/;
  if (!eyes.test(svg) || !mouth.test(svg)) throw new Error(`${name}.svg에서 얼굴을 찾지 못했다. 원본의 눈·입 모양이 바뀌었는지 본다.`);
  return svg.replace(blush, "").replace(mouth, "").replace(eyes, newFace);
}

mkdirSync("public/assets/expr", { recursive: true });
for (const [name, at] of Object.entries(CHARACTERS)) {
  const original = readFileSync(`public/assets/${name}.svg`, "utf8");
  for (const expression of EXPRESSIONS) {
    writeFileSync(`public/assets/expr/${name}-${expression}.svg`, swapFace(name, original, face(expression, at)));
  }
}
console.log(`public/assets/expr/에 ${Object.keys(CHARACTERS).length * EXPRESSIONS.length}개를 만들었다.`);
