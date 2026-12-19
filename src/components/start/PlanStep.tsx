"use client";

import { useState } from "react";
import { Button, ElementIcon, Gap, Screen } from "@/components/ui";

const MAX = 40;

/** 4. 처량한 계획 */
export function PlanStep({ onDone }: { onDone: (plan: string) => void }) {
  const [plan, setPlan] = useState("");
  return (
    <Screen tone="cream">
      <h1 className="text-[23px]">
        올해 가장 처량한
        <br />
        크리스마스 계획은?
      </h1>
      <textarea
        aria-label="처량한 크리스마스 계획"
        className="min-h-[74px] w-full resize-none rounded-[14px] border-2 border-pink bg-white p-3 shadow-[0_2px_8px_rgba(58,20,32,0.05)] outline-none focus:border-red"
        placeholder="귤 까면서 나 홀로 영화 정주행"
        maxLength={MAX}
        value={plan}
        onChange={(e) => setPlan(e.target.value)}
      />
      <p className="text-[13px] text-sub">
        AI 분신이 데이트할 때 이 말을 써요 · {plan.length}/{MAX}
      </p>
      <Gap />
      <div className="flex justify-center">
        <ElementIcon element="tree" size={120} />
      </div>
      <Gap />
      <Button disabled={!plan.trim()} onClick={() => onDone(plan.trim())}>
        트리에 불 켜기
      </Button>
      <Button variant="text" onClick={() => onDone("")}>
        건너뛰기
      </Button>
    </Screen>
  );
}
