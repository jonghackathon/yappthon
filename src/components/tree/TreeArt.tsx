import Image from "next/image";
import Link from "next/link";
import type { Element, Member, TreeView } from "@/shared/types";
import { ELEMENT_NAME } from "@/components/room/Parts";
import "./tree.css";

/** 장식 자리. 배경 그림(bg-tree.webp, 2:3)의 전구 위치를 %로 적었다. 트리가 꽉 차지 않게 6자리만 쓴다. */
const SLOTS: [number, number][] = [
  [50, 31],
  [41, 51.5],
  [58.5, 51.5],
  [28, 70],
  [72, 70],
  [50, 71],
];

/** 트리에 거는 사람 수. 나머지는 순위에서 본다. */
export const TREE_MAX = SLOTS.length;

const charImage = (e: Element) => `/characters/char-${e}.webp`;

function Bauble({ member, mine }: { member: Member; mine: boolean }) {
  return (
    <span className="tr-drop flex flex-col items-center">
      <span
        className={`grid aspect-square w-full place-items-center overflow-hidden rounded-full bg-white shadow-[0_3px_0_rgba(0,0,0,0.18)] ${
          mine ? "ring-[3px] ring-gold" : ""
        } ${member.element === "bell" ? "tr-swing" : ""}`}
      >
        <Image
          src={charImage(member.element)}
          alt={ELEMENT_NAME[member.element]}
          width={96}
          height={96}
          unoptimized
          className="h-full w-full scale-125"
        />
      </span>
      <span
        className={`mt-0.5 max-w-[150%] truncate rounded-full px-1.5 text-[10px] leading-4 font-bold ${
          mine ? "bg-gold text-ink" : "bg-night/70 text-white"
        }`}
      >
        {member.nickname}
      </span>
    </span>
  );
}

/** 트리 그림. 주인은 꼭대기에, 걸린 사람은 장식으로 달린다. 장식을 누르면 그 사람과 주인의 결과지로 간다. */
export function TreeArt({ tree }: { tree: TreeView }) {
  const mineId = tree.myPair?.b.id;
  // 점수가 높은 순(ranking 순서)으로 6명까지 건다. 내가 6위 밖이면 마지막 자리에 나를 건다.
  const byId = new Map(tree.guests.map((g) => [g.id, g]));
  const ranked = tree.ranking.map((p) => byId.get(p.b.id) ?? p.b);
  const top = ranked.slice(0, TREE_MAX);
  const mine = mineId ? ranked.find((g) => g.id === mineId) : undefined;
  const shown = mine && !top.some((g) => g.id === mineId) ? [...top.slice(0, TREE_MAX - 1), mine] : top;
  const rest = tree.guests.length - shown.length;
  const pairOf = new Map(tree.ranking.map((p) => [p.b.id, p.pairId]));
  const place = ([x, y]: [number, number], i: number) => ({
    left: `${x}%`,
    top: `${y}%`,
    animationDelay: `${i * 90}ms`,
  });

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[20px]">
        <Image src="/characters/bg-tree.webp" alt="" fill unoptimized priority className="object-cover" />
        <div className="absolute top-[0.5%] left-1/2 flex w-[22%] -translate-x-1/2 flex-col items-center">
          <Image
            src={charImage(tree.owner.element)}
            alt={`트리 주인 ${tree.owner.nickname}님`}
            width={120}
            height={120}
            unoptimized
            priority
            className="h-auto w-full"
          />
          <span className="-mt-2 max-w-[160%] truncate rounded-full bg-gold px-2 text-[11px] leading-[18px] font-bold text-ink">
            {tree.owner.nickname}
          </span>
        </div>
        {shown.map((m, i) => {
          const pairId = pairOf.get(m.id);
          const className = "absolute w-[15%] -translate-x-1/2 -translate-y-[12%]";
          const bauble = <Bauble member={m} mine={m.id === mineId} />;
          return pairId ? (
            <Link
              key={m.id}
              href={`/report/${encodeURIComponent(tree.code)}/${encodeURIComponent(pairId)}`}
              aria-label={`${tree.owner.nickname}님과 ${m.nickname}님의 결과지 보기`}
              className={className}
              style={place(SLOTS[i], i)}
            >
              {bauble}
            </Link>
          ) : (
            <div key={m.id} className={className} style={place(SLOTS[i], i)}>
              {bauble}
            </div>
          );
        })}
      </div>
      {rest > 0 && (
        <p className="mt-2 text-center text-[13px] opacity-80">
          나머지 {rest}명은 아래 순위에서 볼 수 있어요
        </p>
      )}
    </div>
  );
}
