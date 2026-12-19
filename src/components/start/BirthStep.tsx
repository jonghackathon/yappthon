"use client";

import { useState } from "react";
import { Button, Checkbox, Choice, ChoiceGroup, Gap, Hint, Input, Label, Screen, Title } from "@/components/ui";
import type { JoinInput } from "@/shared/types";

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

  const ready = nickname.trim() && date && adult && (!knowTime || time);

  return (
    <Screen tone="pink">
      <Title>
        산타의 명부에
        <br />
        이름을 올려주세요
      </Title>

      <Label htmlFor="nickname">닉네임</Label>
      <Input id="nickname" value={nickname} maxLength={10} onChange={(e) => setNickname(e.target.value)} />

      <Label htmlFor="date">생년월일 (양력)</Label>
      <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />

      <ChoiceGroup label="태어난 시간">
        <Choice on={knowTime} onClick={() => setKnowTime(true)}>
          시간 입력
        </Choice>
        <Choice on={!knowTime} onClick={() => setKnowTime(false)}>
          몰라요
        </Choice>
      </ChoiceGroup>
      {knowTime && <Input type="time" aria-label="태어난 시간" value={time} onChange={(e) => setTime(e.target.value)} />}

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
    </Screen>
  );
}
