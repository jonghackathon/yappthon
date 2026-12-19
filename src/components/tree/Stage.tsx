"use client";

import { QRCodeSVG } from "qrcode.react";
import { useSyncExternalStore } from "react";
import { ELEMENTS, ELEMENT_ORDER, ElementIcon } from "@/components/ui";
import { SeatMap } from "./SeatMap";
import { josa } from "./josa";
import { useTreeLive } from "./useTreeLive";

const noop = () => () => {};
const useOrigin = () => useSyncExternalStore(noop, () => location.origin, () => "");

/** 발표 화면. 프로젝터에 띄운다. QR, 자리 지도, 입장 대기 줄, 순위 */
export function Stage({ code }: { code: string }) {
  const { tree, error } = useTreeLive(code);
  const origin = useOrigin();

  // 430px 모바일 틀 밖으로 화면 전체를 덮는다.
  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden bg-night font-sans text-white">
      <style>{`
        .seat-pop { animation: seat-pop .7s cubic-bezier(.2,1.6,.4,1) both; }
        @keyframes seat-pop { 0% { transform: scale(0) rotate(-30deg); filter: brightness(3); } 100% { transform: none; } }
        .slide-in { animation: slide-in .45s ease-out both; }
        @keyframes slide-in { from { opacity: 0; transform: translateY(-0.8vw); } }
      `}</style>

      {!tree ? (
        <p className="m-auto font-jua text-[2.4vw]">{error || "트리를 불러오는 중이에요"}</p>
      ) : (
        <>
          <section className="flex w-[64vw] flex-col justify-center gap-[1.2vw] px-[2vw]">
            <div className="flex items-end justify-between">
              <h1 className="font-jua text-[2.6vw] leading-none">{tree.name}</h1>
              <p className="text-[1.2vw] text-white/70">
                {tree.demo && <span className="mr-2 rounded-full bg-gold px-3 py-0.5 font-bold text-ink">데모 화면</span>}
                재미로 보는 궁합
              </p>
            </div>
            <SeatMap guests={tree.guests} />
            <Latest tree={tree} />
          </section>

          <aside className="flex w-[36vw] flex-col gap-[1.2vw] bg-[#241b45] p-[1.8vw]">
            <div className="flex items-center gap-[1.4vw]">
              <div className="rounded-[1vw] bg-white p-[0.8vw]">
                {origin && <QRCodeSVG value={`${origin}/tree/${tree.code}?seat=1`} size={512} className="size-[12vw]" />}
              </div>
              <div className="flex flex-col gap-[0.5vw]">
                <p className="font-jua text-[2vw] leading-tight">
                  이 방에 내 인연이
                  <br />
                  있을까요?
                </p>
                <p className="text-[1.1vw] text-white/70">QR을 찍고 자리를 골라주세요</p>
              </div>
            </div>

            <div className="flex items-baseline gap-[0.6vw]">
              <b className="font-jua text-[4.2vw] leading-none text-gold">{tree.guests.length}</b>
              <span className="text-[1.4vw]">명이 불을 켰어요</span>
              <span className="ml-auto text-[1vw] text-white/50">
                정원 {tree.capacity - 1}명
              </span>
            </div>

            <Queue queue={tree.queue} full={tree.guests.length >= tree.capacity - 1} />
            <Top tree={tree} />
            <Energy tree={tree} />
          </aside>
        </>
      )}
    </div>
  );
}

type Tree = NonNullable<ReturnType<typeof useTreeLive>["tree"]>;

/** 방금 들어온 사람 */
function Latest({ tree }: { tree: Tree }) {
  const last = tree.guests.at(-1);
  if (!last) return <p className="text-center text-[1.3vw] text-white/70">첫 번째로 불을 켜 보세요</p>;
  return (
    <p key={last.id} className="slide-in flex items-center justify-center gap-[0.6vw] text-[1.3vw]">
      <span className="[&>img]:size-[2.2vw]">
        <ElementIcon element={last.element} />
      </span>
      <span>
        <b>{last.nickname}</b>님이
        {last.seat ? ` ${last.seat.team}조 ${last.seat.seat}번에 ` : " "}
        {josa(ELEMENTS[last.element].name, "으로", "로")} 불을 켰어요
      </span>
    </p>
  );
}

/** 입장 대기 줄 */
function Queue({ queue, full }: { queue: Tree["queue"]; full: boolean }) {
  return (
    <div className="rounded-[1vw] bg-white/8 p-[1vw]">
      <div className="mb-[0.5vw] flex items-center gap-[0.6vw] text-[1.1vw]">
        <span className={`size-[0.7vw] rounded-full ${queue.length ? "animate-pulse bg-gold" : "bg-pine"}`} />
        {queue.length ? (
          <span>
            입장 대기 <b className="text-gold">{queue.length}명</b> · 순서대로 들어가고 있어요
          </span>
        ) : (
          <span>{full ? "자리가 다 찼어요. 순위를 지켜봐 주세요" : "대기 없이 바로 들어와요"}</span>
        )}
      </div>
      <ol className="flex min-h-[2vw] flex-wrap gap-[0.4vw]">
        {queue.slice(0, 12).map((q, i) => (
          <li key={q.turn} className="slide-in rounded-full bg-white/12 px-[0.7vw] py-[0.15vw] text-[0.95vw]">
            <b className="mr-1 text-gold">{i + 1}</b>
            {q.nickname}
          </li>
        ))}
        {queue.length > 12 && <li className="px-[0.4vw] text-[0.95vw] text-white/60">외 {queue.length - 12}명</li>}
      </ol>
    </div>
  );
}

/** 주인과 가장 잘 맞는 순위 */
function Top({ tree }: { tree: Tree }) {
  if (!tree.ranking.length) return null;
  return (
    <div className="flex flex-col gap-[0.4vw]">
      <p className="font-jua text-[1.4vw]">{tree.owner.nickname}님과 찰떡궁합</p>
      {tree.ranking.slice(0, 3).map((p, i) => (
        <div
          key={p.pairId}
          className={`flex items-center gap-[0.7vw] rounded-[0.8vw] px-[0.9vw] py-[0.4vw] text-[1.1vw] ${
            i === 0 ? "bg-gold text-ink" : "bg-white text-ink"
          }`}
        >
          <b className="w-[2.2vw]">{i + 1}위</b>
          <span className="[&>img]:size-[2vw]">
            <ElementIcon element={p.b.element} />
          </span>
          <b className="min-w-0 flex-1 truncate">{p.b.nickname}</b>
          <span className="truncate text-sub">{p.coupleName}</span>
          <b className="font-jua text-[1.4vw] text-red">{p.score}</b>
        </div>
      ))}
    </div>
  );
}

/** 이 방의 기운: 사물별 비율 */
function Energy({ tree }: { tree: Tree }) {
  const total = tree.guests.length;
  if (!total) return null;
  const counts = ELEMENT_ORDER.map((el) => ({ el, n: tree.guests.filter((g) => g.element === el).length })).sort(
    (a, b) => b.n - a.n,
  );
  return (
    <div className="mt-auto flex flex-col gap-[0.35vw]">
      <p className="text-[1.1vw] text-white/80">이 방은 {josa(ELEMENTS[counts[0].el].name, "이", "가")} 제일 많아요</p>
      {counts.map(({ el, n }) => (
        <div key={el} className="flex items-center gap-[0.6vw] text-[0.95vw]">
          <span className="[&>img]:size-[1.6vw]">
            <ElementIcon element={el} />
          </span>
          <div className="h-[0.8vw] flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gold transition-[width] duration-700"
              style={{ width: `${(n / total) * 100}%` }}
            />
          </div>
          <b className="w-[3vw] text-right">{Math.round((n / total) * 100)}%</b>
        </div>
      ))}
    </div>
  );
}
