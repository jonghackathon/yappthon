"use client";

import { useEffect, useRef } from "react";

export interface WheelOption {
  value: string;
  label: string;
}

export interface WheelColumn {
  key: string;
  options: WheelOption[];
}

interface WheelSheetProps<T extends Record<string, string>> {
  open: boolean;
  title: string;
  columns: WheelColumn[];
  value: T;
  onChange: (value: T, key: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

const ITEM_H = 42;
const WHEEL_THRESHOLD = 42;
const WHEEL_COOLDOWN_MS = 55;

/** 모바일 네이티브 관성 스크롤 스냅 + 데스크톱 휠 감도 보정 바텀시트 피커 */
export function WheelSheet<T extends Record<string, string>>({
  open,
  title,
  columns,
  value,
  onChange,
  onClose,
  onConfirm,
}: WheelSheetProps<T>) {
  const areaRef = useRef<HTMLDivElement | null>(null);
  const colRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const accRef = useRef<Record<string, number>>({});
  const lastStepRef = useRef<Record<string, number>>({});
  const latestRef = useRef({ columns, value, onChange });

  useEffect(() => {
    latestRef.current = { columns, value, onChange };
  }, [columns, value, onChange]);

  // 바텀시트가 열린 동안 뒷배경 스크롤 잠금
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // 시트가 열릴 때 현재 선택값 위치로 즉시 스크롤 맞춤
  useEffect(() => {
    if (!open) return;
    for (const col of latestRef.current.columns) {
      const el = colRefs.current[col.key];
      if (!el) continue;
      const idx = Math.max(0, col.options.findIndex((o) => o.value === latestRef.current.value[col.key]));
      el.scrollTop = idx * ITEM_H;
    }
  }, [open]);

  // 월 변경 등으로 옵션 길이가 줄어들었을 때 스크롤 위치 보정
  useEffect(() => {
    if (!open) return;
    for (const col of columns) {
      const el = colRefs.current[col.key];
      if (!el) continue;
      const maxTop = Math.max(0, (col.options.length - 1) * ITEM_H);
      if (el.scrollTop > maxTop) {
        el.scrollTop = maxTop;
      }
    }
  }, [open, columns]);

  // 데스크톱 트랙패드/마우스 휠: 누적 임계값 + 쿨다운으로 한 칸씩 이동
  useEffect(() => {
    const area = areaRef.current;
    if (!open || !area) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { columns: cols, value: cur, onChange: emit } = latestRef.current;
      if (!cols.length) return;

      const rect = area.getBoundingClientRect();
      const relX = Math.max(0, Math.min(rect.width - 1, e.clientX - rect.left));
      const colIdx = Math.floor((relX / rect.width) * cols.length);
      const col = cols[colIdx];
      if (!col || !col.options.length) return;

      const now = performance.now();
      const prevAcc = accRef.current[col.key] ?? 0;
      const nextAcc = Math.sign(prevAcc) === Math.sign(e.deltaY) || prevAcc === 0 ? prevAcc + e.deltaY : e.deltaY;

      if (Math.abs(nextAcc) < WHEEL_THRESHOLD) {
        accRef.current[col.key] = nextAcc;
        return;
      }

      if (now - (lastStepRef.current[col.key] ?? 0) < WHEEL_COOLDOWN_MS) {
        accRef.current[col.key] = Math.sign(nextAcc) * (WHEEL_THRESHOLD * 0.5);
        return;
      }

      const dir = nextAcc > 0 ? 1 : -1;
      accRef.current[col.key] = 0;
      lastStepRef.current[col.key] = now;

      const curIdx = col.options.findIndex((o) => o.value === cur[col.key]);
      const nextIdx = Math.max(0, Math.min(col.options.length - 1, (curIdx === -1 ? 0 : curIdx) + dir));
      const nextOpt = col.options[nextIdx];
      const colEl = colRefs.current[col.key];
      if (colEl) {
        colEl.scrollTo({ top: nextIdx * ITEM_H, behavior: "smooth" });
      }
      if (nextOpt && nextOpt.value !== cur[col.key]) {
        emit({ ...cur, [col.key]: nextOpt.value } as T, col.key);
      }
    };

    area.addEventListener("wheel", handleWheel, { passive: false });
    return () => area.removeEventListener("wheel", handleWheel);
  }, [open]);

  if (!open) return null;

  const handleColScroll = (col: WheelColumn) => {
    const el = colRefs.current[col.key];
    if (!el || !col.options.length) return;
    const idx = Math.max(0, Math.min(col.options.length - 1, Math.round(el.scrollTop / ITEM_H)));
    const opt = col.options[idx];
    if (opt && opt.value !== value[col.key]) {
      onChange({ ...value, [col.key]: opt.value } as T, col.key);
    }
  };

  const handleSelect = (col: WheelColumn, idx: number) => {
    const opt = col.options[idx];
    const el = colRefs.current[col.key];
    if (el) {
      el.scrollTo({ top: idx * ITEM_H, behavior: "smooth" });
    }
    if (opt && opt.value !== value[col.key]) {
      onChange({ ...value, [col.key]: opt.value } as T, col.key);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overscroll-none bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-3xl bg-white px-5 pt-4 pb-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={onClose} className="px-1 py-1 text-sm text-sub">
            취소
          </button>
          <h2 className="text-lg text-ink">{title}</h2>
          <button type="button" onClick={onConfirm} className="px-1 py-1 text-sm font-bold text-red">
            완료
          </button>
        </div>

        <div ref={areaRef} className="relative h-[210px] rounded-2xl bg-pink/30 px-2">
          {/* 중앙 선택 하이라이트 바 */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-2 top-1/2 h-[42px] -translate-y-1/2 rounded-xl bg-white/80 shadow-xs"
          />

          <div className="relative z-10 flex h-full [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]">
            {columns.map((col) => (
              <div
                key={col.key}
                ref={(el) => {
                  colRefs.current[col.key] = el;
                }}
                onScroll={() => handleColScroll(col)}
                className="h-full flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain py-[84px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {col.options.map((opt, idx) => {
                  const selected = opt.value === value[col.key];
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(col, idx)}
                      className={`flex h-[42px] w-full snap-center cursor-pointer select-none items-center justify-center transition-colors ${
                        selected ? "text-[17px] font-bold text-ink" : "text-[15px] text-sub/60"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
