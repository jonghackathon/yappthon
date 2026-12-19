"use client";

import { startTransition, useEffect, useState } from "react";
import { mockRoom } from "@/shared/mock";
import type { RoomView } from "@/shared/types";

/** GET /api/rooms/{code} 를 3초마다 다시 부른다. demo 는 가짜 데이터. */
export function useRoom(code: string) {
  const demo = code === "demo";
  const [room, setRoom] = useState<RoomView | null>(demo ? mockRoom : null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (demo) return;
    let alive = true;
    let last = "";
    const load = async () => {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(code)}`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const text = await res.text();
        if (!alive) return;
        setError(false);
        // 바뀐 게 없으면 그대로 둔다. 안 그러면 3초마다 화면 전환이 돈다.
        if (text === last) return;
        last = text;
        // 순위 줄이 움직이며 바뀌려면 transition 안에서 바꿔야 한다
        startTransition(() => setRoom(JSON.parse(text) as RoomView));
      } catch {
        if (alive) setError(true);
      }
    };
    load();
    const id = setInterval(load, 3000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [code, demo]);

  return { room, error, demo };
}
