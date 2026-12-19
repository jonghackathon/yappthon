"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BirthStep } from "./BirthStep";
import { DiagnosisStep } from "./DiagnosisStep";
import { PlanStep } from "./PlanStep";
import type { JoinInput, SajuResult } from "@/shared/types";

type Step = "birth" | "diag" | "plan";

export function StartFlow({ room, tree = null }: { room: string | null; tree?: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("birth");
  const [input, setInput] = useState<Omit<JoinInput, "plan"> | null>(null);
  const [saju, setSaju] = useState<SajuResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
      onDone={async (plan) => {
        const join: JoinInput = { ...input, plan };
        if (tree) {
          // 트리 화면이 이 값을 꺼내 본문으로 보낸다. tree가 "new"면 내 트리를 만든다.
          sessionStorage.setItem(`treeJoin:${tree}`, JSON.stringify(join));
          router.push(`/tree/${encodeURIComponent(tree)}`);
          return;
        }
        if (room) {
          // 방에 들어간다. 생일은 본문으로만 보낸다. 실패하면 생일 입력으로 돌아가 문구를 보여준다.
          try {
            const res = await fetch(`/api/rooms/${encodeURIComponent(room)}/members`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(join),
            });
            if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
            router.push(`/room/${encodeURIComponent(room)}`);
          } catch (e) {
            setError((e instanceof Error && e.message) || "방에 들어가지 못했어요. 잠시 후 다시 시도해 주세요.");
            setStep("birth");
          }
          return;
        }
        sessionStorage.setItem("joinInput", JSON.stringify(join));
        router.push("/room/new");
      }}
    />
  );
}
