"use client";

import { useEffect, useState } from "react";
import { mockDate } from "@/shared/mock";
import type { DateLine, DateScene, Element } from "@/shared/types";
import { Card, DemoBadge, Gap, LinkBtn, Obj, Santa, Screen, Tag } from "@/components/room/Parts";

function Say({ line, a, b, sulky = false }: { line: DateLine; a: Element; b: Element; sulky?: boolean }) {
  const right = line.speaker === "a";
  return (
    <div className={`flex items-end gap-1.5 ${right ? "flex-row-reverse" : ""}`}>
      <Obj element={right ? a : b} size={40} expression={sulky ? "sulky" : "base"} />
      <div className={`max-w-[82%] rounded-[18px] px-3 py-2 ${right ? "bg-gold" : "bg-white"}`}>
        {line.text}
        {line.fromPlan && <span className="mt-1 block text-[11px] text-deep">내가 쓴 계획에서 나온 말</span>}
      </div>
    </div>
  );
}

/** 9. AI 분신 데이트 */
export function DateScreen({ code }: { code: string }) {
  const demo = code === "demo";
  const [scene, setScene] = useState<DateScene | null>(demo ? mockDate : null);

  useEffect(() => {
    if (demo) return;
    // C의 POST /api/ai/date. 실패하면 준비된 대화를 보여준다.
    fetch("/api/ai/date", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: DateScene) => setScene(data))
      .catch(() => setScene(mockDate));
  }, [code, demo]);

  if (!scene) {
    return (
      <Screen tone="cream">
        <Gap />
        <p className="text-center">AI 분신이 만나는 중이에요</p>
        <Gap />
      </Screen>
    );
  }

  const { a, b } = scene.pair;
  return (
    <Screen tone="cream">
      {demo && <DemoBadge />}
      <Tag className="self-center">AI 분신의 대화</Tag>
      {scene.good.map((line, i) => (
        <Say key={`g${i}`} line={line} a={a.element} b={b.element} />
      ))}
      <p className="text-center font-jua text-lg text-deep">그런데 싸우기 직전!</p>
      {scene.fight.map((line, i) => (
        <Say key={`f${i}`} line={line} a={a.element} b={b.element} sulky />
      ))}
      <Gap />
      <Card className="flex items-center gap-2.5">
        <Santa size={44} />
        <b>“{scene.santaComment}”</b>
      </Card>
      <LinkBtn href={`/mission/${code}`}>산타의 미션 받기</LinkBtn>
    </Screen>
  );
}
