"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { JoinInput } from "@/shared/types";
import { Btn, Card, Gap, LinkBtn, Obj, Screen } from "./Parts";

/** 18. 방 만들기 */
export function RoomNew() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const raw = sessionStorage.getItem("joinInput");
    if (!raw) return router.replace("/start");
    // 방 이름은 만든 사람 닉네임으로 정한다. 생일은 화면에 꺼내지 않는다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNickname((JSON.parse(raw) as JoinInput).nickname);
  }, [router]);

  const create = async () => {
    const raw = sessionStorage.getItem("joinInput");
    if (!raw) return router.replace("/start");
    const member: JoinInput = JSON.parse(raw);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      const { code } = (await res.json()) as { code: string };
      sessionStorage.removeItem("joinInput");
      const url = `${location.origin}/room/${code}`;
      await navigator.clipboard
        ?.writeText(`우리 중에 크리스마스에 붙여놔야 할 두 사람은?\n${url}`)
        .catch(() => {});
      router.push(`/room/${code}`);
    } catch (e) {
      setError((e instanceof Error && e.message) || "방을 만들지 못했어요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  };

  return (
    <Screen tone="cream">
      <h1 className="text-[23px]">
        누구랑 순위를
        <br />
        볼까요?
      </h1>
      {nickname && <p className="text-[15px] font-bold text-red">{nickname}님의 단톡방</p>}
      <div className="mt-2.5 flex justify-center">
        <Obj element="tree" size={120} />
      </div>
      <Card>
        <b>친구들은 이렇게 들어와요</b>
        <p className="text-[13px]">
          링크를 누르고 생일만 넣으면 끝.
          <br />
          생일은 서로 볼 수 없어요.
        </p>
      </Card>
      <Gap />
      {error && <p className="text-center text-[13px] text-red">{error}</p>}
      <Btn disabled={busy} onClick={create}>
        링크 만들고 단톡방에 보내기
      </Btn>
      <p className="text-center text-[13px] text-sub">2명부터 30명까지 · 로그인 없음</p>
      <LinkBtn href="/tree/new" v="text">
        단톡방 대신 내 트리 만들기
      </LinkBtn>
    </Screen>
  );
}
