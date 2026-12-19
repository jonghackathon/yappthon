import type { Element } from "@/shared/types";

/** 사주 오행. 진단서에서는 크리스마스 이름 대신 이 이름으로 보여준다. */
export const OHAENG: Record<Element, { ko: string; hanja: string; color: string; soft: string }> = {
  tree: { ko: "목", hanja: "木", color: "#247a58", soft: "#dff0e7" },
  fire: { ko: "화", hanja: "火", color: "#d93648", soft: "#ffdde3" },
  cookie: { ko: "토", hanja: "土", color: "#b7791f", soft: "#fdf0d2" },
  bell: { ko: "금", hanja: "金", color: "#6b7280", soft: "#eceef1" },
  snow: { ko: "수", hanja: "水", color: "#2f5d9e", soft: "#dce9f8" },
};

/** 상생 순서. 목 → 화 → 토 → 금 → 수 → 목 */
const CYCLE: Element[] = ["tree", "fire", "cookie", "bell", "snow"];

const W = 300;
const H = 268;
const CX = W / 2;
const CY = 142;
const R = 100;

// 목을 맨 위에 두고 시계 방향으로 돈다
const pos = (i: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
};

/** 원 크기. 없으면 작은 점선 원, 많을수록 커진다 */
const radius = (count: number) => (count === 0 ? 22 : Math.min(24 + count * 5, 42));

/** 오행 상생 원. 내 기운(일간)은 테두리와 "나" 표시로 구분한다. */
export function OhaengWheel({ counts, me }: { counts: Record<Element, number>; me: Element }) {
  const nodes = CYCLE.map((el, i) => ({ el, ...pos(i), r: radius(counts[el]) }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-[300px]" role="img" aria-label="오행 상생 원">
      <defs>
        <marker id="ohaeng-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#c9b8aa" />
        </marker>
      </defs>

      {/* 상생 화살표: 원 가장자리에서 다음 원 가장자리까지 */}
      {nodes.map((n, i) => {
        const next = nodes[(i + 1) % nodes.length];
        const dx = next.x - n.x;
        const dy = next.y - n.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        return (
          <line
            key={n.el}
            x1={n.x + ux * (n.r + 4)}
            y1={n.y + uy * (n.r + 4)}
            x2={next.x - ux * (next.r + 6)}
            y2={next.y - uy * (next.r + 6)}
            stroke="#c9b8aa"
            strokeWidth={2}
            markerEnd="url(#ohaeng-arrow)"
          />
        );
      })}

      <text x={CX} y={CY + 4} textAnchor="middle" fontSize={12} fill="#80505d">
        상생
      </text>

      {nodes.map((n) => {
        const o = OHAENG[n.el];
        const count = counts[n.el];
        const mine = n.el === me;
        return (
          <g key={n.el}>
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={count ? o.soft : "#ffffff"}
              stroke={count ? o.color : "#cbbfb5"}
              strokeWidth={mine ? 4 : 2}
              strokeDasharray={count ? undefined : "4 4"}
            />
            <text
              x={n.x}
              y={n.y + (count ? -1 : 5)}
              textAnchor="middle"
              fontSize={count ? 20 : 15}
              fontWeight={700}
              fill={count ? o.color : "#b3a59a"}
            >
              {o.hanja}
            </text>
            <text x={n.x} y={n.y + (count ? 16 : 40)} textAnchor="middle" fontSize={11} fill={count ? o.color : "#b3a59a"}>
              {o.ko} {count}
            </text>
            {mine && (
              <g>
                <rect x={n.x + n.r - 14} y={n.y - n.r - 6} width={26} height={17} rx={8.5} fill="#d93648" />
                <text x={n.x + n.r - 1} y={n.y - n.r + 6.5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
                  나
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
