"use client";

import { useMemo, useState } from "react";
import { Button, Checkbox, Choice, ChoiceGroup, Gap, Hint, Input, Label, Screen, Title } from "@/components/ui";
import type { JoinInput } from "@/shared/types";
import { WheelSheet, type WheelColumn } from "./WheelSheet";

type DateDraft = { year: string; month: string; day: string };
type TimeDraft = { ampm: string; hour: string; minute: string };

const pad = (n: number) => String(n).padStart(2, "0");

const YEARS = Array.from({ length: 2007 - 1950 + 1 }, (_, i) => {
  const y = String(1950 + i);
  return { value: y, label: `${y}년` };
});

const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const m = pad(i + 1);
  return { value: m, label: `${i + 1}월` };
});

const AMPMS = [
  { value: "AM", label: "오전" },
  { value: "PM", label: "오후" },
];

const HOURS_12 = ["12", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"].map((h) => ({
  value: h,
  label: `${Number(h)}시`,
}));

const MINUTES = Array.from({ length: 60 }, (_, i) => {
  const m = pad(i);
  return { value: m, label: `${m}분` };
});

function daysInMonth(year: string, month: string) {
  return new Date(Number(year), Number(month), 0).getDate();
}

function toDateDraft(date: string): DateDraft {
  const [y, m, d] = date ? date.split("-") : ["1999", "01", "01"];
  return { year: y, month: m, day: d };
}

function toTimeDraft(time: string): TimeDraft {
  if (!time) return { ampm: "PM", hour: "12", minute: "00" };
  const [hh, mm] = time.split(":");
  const h = Number(hh);
  const ampm = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { ampm, hour: pad(h12), minute: mm };
}

function formatDateLabel(date: string) {
  const [y, m, d] = date.split("-");
  return `${y}년 ${Number(m)}월 ${Number(d)}일`;
}

function formatTimeLabel(time: string) {
  const { ampm, hour, minute } = toTimeDraft(time);
  return `${ampm === "AM" ? "오전" : "오후"} ${Number(hour)}시 ${minute}분`;
}

function to24HourTime({ ampm, hour, minute }: TimeDraft) {
  const h12 = Number(hour) % 12;
  const h24 = ampm === "PM" ? h12 + 12 : h12;
  return `${pad(h24)}:${minute}`;
}

/** 2. 생일 입력 */
export function BirthStep({
  onDone,
  busy = false,
  error = "",
}: {
  onDone: (value: Omit<JoinInput, "plan">) => void;
  /** 진단을 기다리는 중 */
  busy?: boolean;
  /** 진단에 실패했을 때 보여줄 문구 */
  error?: string;
}) {
  const [nickname, setNickname] = useState("");
  const [date, setDate] = useState("");
  const [knowTime, setKnowTime] = useState(false);
  const [time, setTime] = useState("");
  const [adult, setAdult] = useState(false);

  const [picker, setPicker] = useState<"date" | "time" | null>(null);
  const [dateDraft, setDateDraft] = useState<DateDraft>(() => toDateDraft(""));
  const [timeDraft, setTimeDraft] = useState<TimeDraft>(() => toTimeDraft(""));

  const dateColumns = useMemo<WheelColumn[]>(() => {
    const maxDay = daysInMonth(dateDraft.year, dateDraft.month);
    const days = Array.from({ length: maxDay }, (_, i) => {
      const d = pad(i + 1);
      return { value: d, label: `${i + 1}일` };
    });
    return [
      { key: "year", options: YEARS },
      { key: "month", options: MONTHS },
      { key: "day", options: days },
    ];
  }, [dateDraft.year, dateDraft.month]);

  const timeColumns = useMemo<WheelColumn[]>(
    () => [
      { key: "ampm", options: AMPMS },
      { key: "hour", options: HOURS_12 },
      { key: "minute", options: MINUTES },
    ],
    [],
  );

  const openDatePicker = () => {
    setDateDraft(toDateDraft(date));
    setPicker("date");
  };

  const openTimePicker = () => {
    setTimeDraft(toTimeDraft(time));
    setPicker("time");
  };

  const handleDateChange = (next: DateDraft) => {
    const maxDay = daysInMonth(next.year, next.month);
    const clampedDay = Number(next.day) > maxDay ? pad(maxDay) : next.day;
    setDateDraft({ ...next, day: clampedDay });
  };

  const ready = nickname.trim() && date && adult && (!knowTime || time);

  return (
    <Screen tone="cream">
      <Title>
        산타의 명부에
        <br />
        이름을 올려주세요
      </Title>

      <Label htmlFor="nickname">닉네임</Label>
      <Input id="nickname" value={nickname} maxLength={10} onChange={(e) => setNickname(e.target.value)} />

      <Label htmlFor="date-trigger">생년월일 (양력)</Label>
      <button
        id="date-trigger"
        type="button"
        onClick={openDatePicker}
        className={`min-h-[46px] w-full rounded-[14px] border-2 border-pink bg-white px-3 text-left shadow-[0_2px_8px_rgba(58,20,32,0.05)] outline-none focus:border-red ${
          date ? "text-ink" : "text-sub/60"
        }`}
      >
        {date ? formatDateLabel(date) : "생년월일을 선택해주세요"}
      </button>

      <ChoiceGroup label="태어난 시간">
        <Choice
          on={knowTime}
          onClick={() => {
            setKnowTime(true);
            if (!time) openTimePicker();
          }}
        >
          시간 입력
        </Choice>
        <Choice on={!knowTime} onClick={() => setKnowTime(false)}>
          몰라요
        </Choice>
      </ChoiceGroup>
      {knowTime && (
        <button
          type="button"
          aria-label="태어난 시간"
          onClick={openTimePicker}
          className={`min-h-[46px] w-full rounded-[14px] border-2 border-pink bg-white px-3 text-left shadow-[0_2px_8px_rgba(58,20,32,0.05)] outline-none focus:border-red ${
            time ? "text-ink" : "text-sub/60"
          }`}
        >
          {time ? formatTimeLabel(time) : "태어난 시간을 선택해주세요"}
        </button>
      )}

      <Checkbox checked={adult} onChange={(e) => setAdult(e.target.checked)}>
        만 19세 이상이에요
      </Checkbox>
      <Hint>생일은 궁합 계산에만 쓰고 다른 사람에게 보여주지 않아요.</Hint>

      {error && <Hint error>{error}</Hint>}

      <Gap />
      <Button
        disabled={!ready || busy}
        onClick={() => onDone({ nickname: nickname.trim(), birth: { date, time: knowTime ? time : null } })}
      >
        {busy ? "진단하는 중이에요" : "진단받기"}
      </Button>

      <WheelSheet
        open={picker === "date"}
        title="생년월일 선택"
        columns={dateColumns}
        value={dateDraft}
        onChange={handleDateChange}
        onClose={() => setPicker(null)}
        onConfirm={() => {
          setDate(`${dateDraft.year}-${dateDraft.month}-${dateDraft.day}`);
          setPicker(null);
        }}
      />

      <WheelSheet
        open={picker === "time"}
        title="태어난 시간 선택"
        columns={timeColumns}
        value={timeDraft}
        onChange={setTimeDraft}
        onClose={() => setPicker(null)}
        onConfirm={() => {
          setTime(to24HourTime(timeDraft));
          setPicker(null);
        }}
      />
    </Screen>
  );
}
