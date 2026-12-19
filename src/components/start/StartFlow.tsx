"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BirthStep } from "./BirthStep";
import { DiagnosisStep } from "./DiagnosisStep";
import { PlanStep } from "./PlanStep";
import type { JoinInput, SajuResult } from "@/shared/types";

type Step = "birth" | "diag" | "plan";

/** makeTree면 마지막에 내 트리를 만들고 /tree/[code]로 간다. */
export function StartFlow({ room, makeTree = false }: { room: string | null; makeTree?: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("birth");
  const [input, setInput] = useState<Omit<JoinInput, "plan"> | null>(null);
  const [saju, setSaju] = useState<SajuResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // 생일은 본문으로만 보낸다. 실패하면 생일 입력으로 돌아가 문구를 보여준다.
  const createTree = async (join: JoinInput) => {
    try {
      const res = await fetch("/api/trees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(join),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/tree/${data.code}`);
    } catch (e) {
      setError((e instanceof Error && e.message) || "잠시 후 다시 시도해 주세요.");
      setStep("birth");
    }
  };

  if (step === "birth" || !input) {
    return (
      <BirthStep
        busy={busy}
        error={error}
        onDone={async (value) => {
          setBusy(true);
          setError("");
          try {
            // 생일은 본문으로만 보낸다. 주소에 넣지 않는다.
            const res = await fetch("/api/saju", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(value.birth),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setInput(value);
            setSaju(data as SajuResult);
            setStep("diag");
          } catch (e) {
            setError((e instanceof Error && e.message) || "잠시 후 다시 시도해 주세요.");
          } finally {
            setBusy(false);
          }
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
        if (makeTree) {
          void createTree(join);
          return;
        }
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
