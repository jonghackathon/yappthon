"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { JoinInput } from "@/shared/types";
import { Btn, Card, Gap, LinkBtn, Obj, Screen } from "./Parts";

/** 18. 방 만들기 */
export function RoomNew() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem("joinInput")) router.replace("/start");
  }, [router]);

  const create = async () => {
    const raw = sessionStorage.getItem("joinInput");
    if (!raw) return router.replace("/start");
    const member: JoinInput = JSON.parse(raw);
    setBusy(true);
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), member }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { code } = (await res.json()) as { code: string };
      sessionStorage.removeItem("joinInput");
      const url = `${location.origin}/room/${code}`;
      await navigator.clipboard
        ?.writeText(`우리 중에 크리스마스에 붙여놔야 할 두 사람은?\n${url}`)
        .catch(() => {});
      router.push(`/room/${code}`);
    } catch {
      // TODO: D의 방 API가 생기기 전에는 데모 방으로 보낸다.
      router.push("/room/demo");
    }
  };

  return (
    <Screen tone="cream">
      <h1 className="text-[23px]">
        누구랑 순위를
        <br />
        볼까요?
      </h1>
      <label htmlFor="room-name" className="-mb-1.5 text-[13px] text-sub">
        방 이름
      </label>
      <input
        id="room-name"
        className="min-h-[46px] w-full rounded-[14px] border-2 border-pink bg-white px-3 outline-none focus:border-red"
        placeholder="올해도 솔로인 우리들"
        maxLength={20}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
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
      <Btn disabled={!name.trim() || busy} onClick={create}>
        링크 만들고 단톡방에 보내기
      </Btn>
      <p className="text-center text-[13px] text-sub">2명부터 30명까지 · 로그인 없음</p>
      <LinkBtn href="/tree/new" v="text">
        단톡방 대신 내 트리 만들기
      </LinkBtn>
    </Screen>
  );
}
