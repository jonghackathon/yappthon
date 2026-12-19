"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
  crystal: boolean;
  angle: number;
  spin: number;
}

interface Surface {
  left: number;
  right: number;
  top: number;
  cols: number;
  pile: Float32Array<ArrayBuffer>;
}

const MAX_FLOOR_PILE = 24;
const MAX_SURFACE_PILE = 11;
const COL_W = 5;
const EDGE_PAD = 10;
/** app/layout.tsx의 모바일 화면 최대 폭 */
const APP_MAX_WIDTH = 430;

function drawCrystal(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1, r * 0.22);
  for (let i = 0; i < 3; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPilePath(
  ctx: CanvasRenderingContext2D,
  startX: number,
  baseY: number,
  pile: Float32Array,
  endX: number,
) {
  ctx.beginPath();
  ctx.moveTo(startX, baseY + 1);
  for (let i = 0; i < pile.length; i++) {
    ctx.lineTo(startX + i * COL_W, baseY - pile[i]);
  }
  ctx.lineTo(endX, baseY + 1);
  ctx.closePath();
}

/** 부드러운 눈송이 + 화면 아래 및 지정 요소(`data-snow-pile`) 위 눈 쌓임 */
export function Snow({ variant = "cream" }: { variant?: "cream" | "night" }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 데스크톱에서는 가운데 430px 앱 화면 안에만 눈을 그린다.
    let width = Math.min(window.innerWidth, APP_MAX_WIDTH);
    let height = window.innerHeight;
    let offsetX = 0;
    let floorCols = Math.ceil(width / COL_W) + 1;
    let floorPile = new Float32Array(floorCols);
    let surfaces: Surface[] = [];

    const syncSurfaces = (resetPile = false) => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-snow-pile]"));
      surfaces = els.flatMap((el, idx) => {
        const rect = el.getBoundingClientRect();
        const left = rect.left - offsetX + EDGE_PAD;
        const right = rect.right - offsetX - EDGE_PAD;
        if (right <= left) return [];
        const cols = Math.ceil((right - left) / COL_W) + 1;
        const prev = !resetPile ? surfaces[idx]?.pile : undefined;
        const pile = new Float32Array(cols);
        if (prev) {
          pile.set(prev.subarray(0, Math.min(prev.length, cols)));
        }
        return [{ left, right, top: rect.top + 2, cols, pile }];
      });
    };

    const resize = () => {
      width = Math.min(window.innerWidth, APP_MAX_WIDTH);
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      offsetX = canvas.getBoundingClientRect().left;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextCols = Math.ceil(width / COL_W) + 1;
      const nextPile = new Float32Array(nextCols);
      nextPile.set(floorPile.subarray(0, Math.min(floorPile.length, nextCols)));
      floorCols = nextCols;
      floorPile = nextPile;
      syncSurfaces(true);
    };

    resize();
    window.addEventListener("resize", resize);

    const count = width < 480 ? 50 : 70;
    const flakes: Flake[] = Array.from({ length: count }, () => {
      const r = Math.random() * 3.2 + 1.4;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r,
        speed: 0.55 + r * 0.25 + Math.random() * 0.35,
        drift: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.5 + Math.random() * 0.45,
        crystal: r > 3.6 && Math.random() > 0.45,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.015,
      };
    });

    const isNight = variant === "night";
    let frame = 0;
    let raf = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      if (++frame % 20 === 0) syncSurfaces(false);

      for (const f of flakes) {
        const prevY = f.y;
        if (!reduced) {
          f.phase += 0.018;
          f.y += f.speed;
          f.x += Math.sin(f.phase) * f.drift;
          f.angle += f.spin;
        }

        // 1) 버튼 등 지정 요소 윗면에 닿았는지 확인
        let landed = false;
        for (const s of surfaces) {
          if (f.x >= s.left && f.x <= s.right) {
            const col = Math.max(0, Math.min(s.cols - 1, Math.floor((f.x - s.left) / COL_W)));
            const targetY = s.top - s.pile[col];
            if (prevY <= s.top + 4 && f.y >= targetY) {
              const edgeFactor = Math.min(col / 3, (s.cols - 1 - col) / 3, 1);
              const cap = MAX_SURFACE_PILE * edgeFactor;
              if (s.pile[col] < cap) {
                s.pile[col] = Math.min(cap, s.pile[col] + f.r * 0.65);
              }
              f.y = -8;
              f.x = Math.random() * width;
              landed = true;
              break;
            }
          }
        }

        // 2) 바닥에 닿았는지 확인
        if (!landed) {
          const col = Math.max(0, Math.min(floorCols - 1, Math.floor(f.x / COL_W)));
          const floorY = height - floorPile[col];
          if (f.y >= floorY) {
            if (floorPile[col] < MAX_FLOOR_PILE) {
              floorPile[col] = Math.min(MAX_FLOOR_PILE, floorPile[col] + f.r * 0.35);
            }
            f.y = -8;
            f.x = Math.random() * width;
          }
        }

        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        if (f.crystal) {
          ctx.strokeStyle = isNight
            ? `rgba(255, 255, 255, ${f.alpha})`
            : `rgba(148, 178, 206, ${f.alpha * 0.85})`;
          drawCrystal(ctx, f.x, f.y, f.r * 1.35, f.angle);
        } else {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.2);
          if (isNight) {
            grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          } else {
            grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, f.alpha + 0.15)})`);
            grad.addColorStop(0.6, `rgba(198, 218, 236, ${f.alpha * 0.55})`);
            grad.addColorStop(1, "rgba(198, 218, 236, 0)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 인접 칸 스무딩
      if (!reduced) {
        for (let i = 1; i < floorCols - 1; i++) {
          floorPile[i] = (floorPile[i - 1] + floorPile[i] * 6 + floorPile[i + 1]) / 8;
        }
        for (const s of surfaces) {
          for (let i = 1; i < s.cols - 1; i++) {
            s.pile[i] = (s.pile[i - 1] + s.pile[i] * 5 + s.pile[i + 1]) / 7;
          }
        }
      }

      // 바닥 쌓인 눈 그리기
      drawPilePath(ctx, 0, height, floorPile, width);
      ctx.fillStyle = isNight ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.95)";
      ctx.fill();
      if (!isNight) {
        ctx.strokeStyle = "rgba(186, 208, 228, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 버튼 등 요소 윗면 쌓인 눈 그리기
      for (const s of surfaces) {
        drawPilePath(ctx, s.left, s.top, s.pile, s.right);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = isNight ? "rgba(255, 255, 255, 0.4)" : "rgba(186, 208, 228, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-y-0 left-1/2 z-20 -translate-x-1/2"
    />
  );
}
