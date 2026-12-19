"use client";

import { useEffect, useRef } from "react";
import Picker from "react-mobile-picker";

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

const WHEEL_THRESHOLD = 42;
const WHEEL_COOLDOWN_MS = 55;

/** 모바일 바텀시트 휠 피커 (데스크톱 트랙패드/마우스 휠 감도 보정 포함) */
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
  const accRef = useRef<Record<string, number>>({});
  const lastStepRef = useRef<Record<string, number>>({});
  const latestRef = useRef({ columns, value, onChange });

  useEffect(() => {
    latestRef.current = { columns, value, onChange };
  }, [columns, value, onChange]);

  useEffect(() => {
    const el = areaRef.current;
    if (!open || !el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { columns: cols, value: cur, onChange: emit } = latestRef.current;
      if (!cols.length) return;

      const rect = el.getBoundingClientRect();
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
      if (nextOpt && nextOpt.value !== cur[col.key]) {
        emit({ ...cur, [col.key]: nextOpt.value } as T, col.key);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40"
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

        <div ref={areaRef} className="relative rounded-2xl bg-pink/30 px-2">
          <Picker
            value={value}
            onChange={(next, key) => onChange(next as T, key)}
            height={210}
            itemHeight={42}
            wheelMode="off"
          >
            {columns.map((col) => (
              <Picker.Column key={col.key} name={col.key}>
                {col.options.map((opt) => (
                  <Picker.Item key={opt.value} value={opt.value}>
                    {({ selected }) => (
                      <span
                        className={`block cursor-pointer select-none text-center transition-colors ${
                          selected ? "text-[17px] font-bold text-ink" : "text-[15px] text-sub/60"
                        }`}
                      >
                        {opt.label}
                      </span>
                    )}
                  </Picker.Item>
                ))}
              </Picker.Column>
            ))}
          </Picker>
        </div>
      </div>
    </div>
  );
}
