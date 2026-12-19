import { ElementIcon } from "@/components/ui";
import type { LiveGuest } from "@/shared/types";

/** 발표장 배치. 한 줄에 왼쪽 탁자들, 통로, 오른쪽 탁자들. 와이어프레임의 행사장 지도와 같다 */
export const ROWS: [number[], number[]][] = [
  [[1, 2, 3], [4, 5]],
  [[6, 7, 8], [9, 10]],
  [[11, 12], [13, 14]],
  [[15, 16], [17, 18]],
  [[19, 20], [21, 22]],
  [[23, 24], [25, 26]],
  [[27, 28], [29, 30]],
];

/** 조-자리 → 앉은 사람 */
export const seatKey = (team: number, seat: number) => `${team}-${seat}`;
export function seatIndex(guests: LiveGuest[]) {
  return new Map(guests.flatMap((g) => (g.seat ? [[seatKey(g.seat.team, g.seat.seat), g] as const] : [])));
}

/** 큰 화면의 자리 지도. 사람이 들어오면 자리에 캐릭터가 켜진다. seat-pop은 처음 그려질 때 한 번 튄다(Stage의 style) */
export function SeatMap({ guests }: { guests: LiveGuest[] }) {
  const bySeat = seatIndex(guests);
  const table = (team: number) => {
    const lit = [1, 2, 3, 4].filter((s) => bySeat.has(seatKey(team, s))).length;
    return (
      <div
        key={team}
        className={`flex w-[8.6vw] flex-col gap-[0.3vw] rounded-[0.8vw] p-[0.45vw] transition-colors duration-700 ${
          lit ? "bg-[#5a4a97]" : "bg-[#3b2f6b]"
        }`}
      >
        <span className="text-[0.85vw] leading-none text-white/70">{team}조</span>
        <div className="grid grid-cols-4 place-items-center">
          {[1, 2, 3, 4].map((s) => {
            const g = bySeat.get(seatKey(team, s));
            if (!g) return <span key={s} className="my-[0.75vw] size-[0.55vw] rounded-full bg-[#8c7bd0]/60" />;
            return (
              <span
                key={s}
                title={g.nickname}
                className="seat-pop [&>img]:size-[1.9vw]"
              >
                <ElementIcon element={g.element} size={34} />
              </span>
            );
          })}
        </div>
      </div>
    );
  };
  return (
    <div className="flex flex-col items-center gap-[0.7vw]">
      <div className="rounded-[0.6vw] bg-white px-[5vw] py-[0.3vw] font-jua text-[1.1vw] text-ink">스크린</div>
      {ROWS.map(([left, right], i) => (
        <div key={i} className="flex gap-[0.6vw]">
          <div className="flex w-[27.2vw] justify-center gap-[0.6vw]">{left.map(table)}</div>
          <div className="w-[2.4vw]" />
          <div className="flex gap-[0.6vw]">{right.map(table)}</div>
        </div>
      ))}
    </div>
  );
}
