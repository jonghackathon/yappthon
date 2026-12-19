"use client";

import { useState } from "react";
import { Button, Choice, ChoiceGroup, Gap, Hint, Screen, Title } from "@/components/ui";
import type { LiveGuest, SeatSpot } from "@/shared/types";
import { ROWS, seatIndex, seatKey } from "./SeatMap";

/** 발표장 자리 고르기. 조를 누르고 몇 번째 자리인지 고른다. */
export function SeatStep({
  guests,
  busy,
  error,
  onDone,
}: {
  guests: LiveGuest[];
  busy: boolean;
  error: string;
  onDone: (seat: SeatSpot | null) => void;
}) {
  const [team, setTeam] = useState<number | null>(null);
  const [seat, setSeat] = useState<number | null>(null);
  const taken = seatIndex(guests);
  const full = (t: number) => [1, 2, 3, 4].every((s) => taken.has(seatKey(t, s)));

  const teamButton = (t: number) => (
    <button
      key={t}
      type="button"
      disabled={full(t)}
      onClick={() => {
        setTeam(t);
        setSeat(null);
      }}
      className={`h-8 w-11 rounded-lg text-sm font-bold disabled:opacity-30 ${
        team === t ? "bg-gold text-ink" : "bg-white/15 text-white"
      }`}
    >
      {t}
    </button>
  );

  return (
    <Screen tone="night">
      <Title>어디에 앉아 있나요?</Title>
      <div className="mx-auto rounded-md bg-white px-8 text-sm text-ink">스크린</div>
      <div className="flex flex-col gap-1.5">
        {ROWS.map(([left, right], i) => (
          <div key={i} className="flex justify-center gap-1.5">
            <div className="flex w-[141px] justify-center gap-1.5">{left.map(teamButton)}</div>
            <div className="w-3" />
            <div className="flex gap-1.5">{right.map(teamButton)}</div>
          </div>
        ))}
      </div>

      {team && (
        <ChoiceGroup label={`${team}조에서 몇 번째 자리?`}>
          {[1, 2, 3, 4].map((s) => (
            <Choice
              key={s}
              on={seat === s}
              disabled={taken.has(seatKey(team, s))}
              className="disabled:opacity-30"
              onClick={() => setSeat(s)}
            >
              {s}
            </Choice>
          ))}
        </ChoiceGroup>
      )}
      <Hint className="text-white/70">앞의 큰 화면, 내 자리에 캐릭터가 켜져요.</Hint>
      {error && (
        <Hint error className="text-gold">
          {error}
        </Hint>
      )}

      <Gap />
      <Button variant="gold" disabled={!team || !seat || busy} onClick={() => onDone({ team: team!, seat: seat! })}>
        {busy ? "불 켜는 중이에요" : "불 켜기"}
      </Button>
      <Button variant="text" className="text-white" disabled={busy} onClick={() => onDone(null)}>
        자리 없이 걸기
      </Button>
    </Screen>
  );
}
