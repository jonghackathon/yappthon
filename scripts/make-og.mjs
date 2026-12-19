// 카카오톡·인스타에 링크를 붙였을 때 뜨는 미리보기 그림(public/og-image.png, 1200x630)을 만든다.
// 밤하늘에 제목, 오른쪽에 사람들이 걸린 트리. 글자는 제목 그림에 들어 있어서 글꼴이 필요 없다.
// 그림 크기를 바꾸면 src/app/layout.tsx의 openGraph.images 크기도 같이 바꾼다.
// 실행: node scripts/make-og.mjs
import { readFileSync } from "node:fs";
import sharp from "sharp";

const W = 1200;
const H = 630;
const TREE = "public/characters/bg-tree.webp";
const asset = (name, width) =>
  sharp(readFileSync(`public/assets/${name}.svg`), { density: 300 }).resize({ width }).png().toBuffer();

// 트리 그림은 세로로 길어서 높이를 760으로 맞춘 뒤 위 70을 잘라 쓴다. 바탕색은 그 그림의 밤하늘 색을 그대로 딴다.
const tall = await sharp(TREE).resize({ height: 760 }).toBuffer();
const treeWidth = (await sharp(tall).metadata()).width;
const tree = await sharp(tall).extract({ left: 0, top: 70, width: treeWidth, height: H }).toBuffer();
const [r, g, b] = await sharp(TREE).extract({ left: 4, top: 4, width: 1, height: 1 }).raw().toBuffer();

const treeLeft = 650;
const cx = treeLeft + treeWidth / 2;
// 트리에 걸린 캐릭터. [그림, 가운데 x, 가운데 y]
const spots = [
  ["snow", cx, 170],
  ["fire", cx - 82, 318],
  ["bell", cx + 82, 318],
  ["cookie", cx - 150, 486],
  ["santa", cx, 496],
  ["gift", cx + 150, 486],
];
const flakes = [
  [90, 70, 7], [250, 40, 5], [430, 60, 6], [610, 110, 5], [40, 330, 6], [560, 460, 5],
  [330, 490, 6], [640, 300, 6], [150, 520, 5], [1150, 90, 6], [1120, 380, 5], [700, 40, 6],
];

const sky = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="rgb(${r},${g},${b})"/>
  ${flakes.map(([x, y, size]) => `<circle cx="${x}" cy="${y}" r="${size}" fill="#fff"/>`).join("")}
</svg>`);
// 눈 언덕, 캐릭터 뒤 흰 동그라미, 풀이 문장 뒤 밝은 바탕(어두운 글자가 밤하늘에 묻히지 않게)
const front = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <ellipse cx="${W / 2}" cy="${H + 150}" rx="${W * 0.8}" ry="215" fill="#fff"/>
  ${spots.map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="52" fill="#fff"/>`).join("")}
  <rect x="104" y="350" width="472" height="56" rx="28" fill="#fdf6ec"/>
</svg>`);
const characters = await Promise.all(
  spots.map(async ([name, x, y]) => ({ input: await asset(name, 78), left: Math.round(x - 39), top: Math.round(y - 39) })),
);

await sharp(sky)
  .composite([
    { input: tree, left: treeLeft, top: 0 },
    { input: front, left: 0, top: 0 },
    ...characters,
    { input: await asset("title", 580), left: 50, top: 150 },
  ])
  .png({ compressionLevel: 9 })
  .toFile("public/og-image.png");
console.log("public/og-image.png", `${W}x${H}`);
