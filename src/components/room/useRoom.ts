"use client";

import { useEffect, useState } from "react";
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
    const load = async () => {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(code)}`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data: RoomView = await res.json();
        if (alive) {
          setRoom(data);
          setError(false);
        }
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
