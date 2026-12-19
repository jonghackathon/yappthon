"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BirthStep } from "./BirthStep";
import { DiagnosisStep } from "./DiagnosisStep";
import { PlanStep } from "./PlanStep";
import type { JoinInput, SajuResult } from "@/shared/types";

type Step = "birth" | "diag" | "plan";

// TODO: C의 POST /api/saju가 생기면 그 결과로 바꾼다.
const mockSaju: SajuResult = {
  element: "snow",
  counts: { tree: 2, fire: 0, cookie: 3, bell: 1, snow: 2 },
};

export function StartFlow({ room }: { room: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("birth");
  const [input, setInput] = useState<Omit<JoinInput, "plan"> | null>(null);
  const [saju, setSaju] = useState<SajuResult | null>(null);

  if (step === "birth" || !input) {
    return (
      <BirthStep
        onDone={(value) => {
          setInput(value);
          // TODO: POST /api/saju 에 value.birth 를 본문으로 보낸다.
          setSaju(mockSaju);
          setStep("diag");
        }}
      />
    );
  }

  if (step === "diag" && saju) {
    return <DiagnosisStep nickname={input.nickname} saju={saju} onNext={() => setStep("plan")} />;
  }

  return (
    <PlanStep
      onDone={(plan) => {
        const join: JoinInput = { ...input, plan };
        if (room) {
          // TODO: POST /api/rooms/{room}/members 에 join 을 본문으로 보낸다.
          router.push(`/room/${room}`);
          return;
        }
        sessionStorage.setItem("joinInput", JSON.stringify(join));
        router.push("/room/new");
      }}
    />
  );
}
