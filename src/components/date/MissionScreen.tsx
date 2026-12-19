"use client";

import { useEffect, useState } from "react";
import { mockMission } from "@/shared/mock";
import type { Mission } from "@/shared/types";
import { Btn, Card, DemoBadge, Gap, LinkBtn, Screen } from "@/components/room/Parts";

/** 23. 1위에게 온 산타의 미션 */
export function MissionScreen({ code }: { code: string }) {
  const demo = code === "demo";
  const [mission, setMission] = useState<Mission | null>(demo ? mockMission : null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (demo) return;
    // C의 POST /api/ai/mission. 실패하면 준비된 미션을 보여준다.
    fetch("/api/ai/mission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: Mission) => setMission(data))
      .catch(() => setMission(mockMission));
  }, [code, demo]);

  if (!mission) {
    return (
      <Screen tone="cream">
        <Gap />
        <p className="text-center">산타가 미션을 고르는 중이에요</p>
        <Gap />
      </Screen>
    );
  }

  const copy = async () => {
    await navigator.clipboard?.writeText(mission.shareText).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };

  return (
    <Screen tone="cream">
      {demo && <DemoBadge />}
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="text-[80px] leading-none" role="img" aria-label="산타">
          🎅
        </span>
        <h1 className="text-[23px]">
          산타의 미션이
          <br />
          도착했어요
        </h1>
        <p className="text-[13px] text-sub">
          1위 {mission.pair.a.nickname} × {mission.pair.b.nickname}에게
        </p>
      </div>
      <Card>
        <b>{mission.title}</b>
        <p className="mt-1">{mission.reason}</p>
        <span className="mt-2 block text-[11px] text-deep">둘이 쓴 계획으로 AI가 만들었어요</span>
      </Card>
      <Card className="bg-gold">
        <b>단톡방에 붙여넣기</b>
        <p>“{mission.shareText}”</p>
      </Card>
      <Gap />
      <Btn onClick={copy}>{copied ? "복사했어요!" : "미션 복사해서 보내기"}</Btn>
      <LinkBtn href={`/room/${code}`} v="text">
        순위로 돌아가기
      </LinkBtn>
    </Screen>
  );
}
