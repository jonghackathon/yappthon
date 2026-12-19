"use client";

import { useEffect, useState } from "react";
import type { LiveMe, TreeLive } from "@/shared/types";

/**
 * 트리를 실시간으로 받는다. SSE로 붙고, 막히면 2초마다 다시 묻는 방식으로 바꾼다.
 * 걸린 직후에는 reconnect()를 불러 새 쿠키로 다시 붙어야 내 대기 순서가 온다.
 */
export function useTreeLive(code: string) {
  const [tree, setTree] = useState<TreeLive | null>(null);
  const [me, setMe] = useState<LiveMe | null>(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"sse" | "poll">("sse");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (mode !== "sse") return;
    const source = new EventSource(`/api/trees/${code}/live`);
    let fails = 0;
    source.addEventListener("tree", (e) => {
      fails = 0;
      setTree(JSON.parse((e as MessageEvent<string>).data));
    });
    source.addEventListener("me", (e) => setMe(JSON.parse((e as MessageEvent<string>).data)));
    source.onerror = () => {
      fails += 1;
      // 서버가 오류 응답을 주면 CLOSED가 된다. 폴링으로 바꾸면 오류 문구도 받아 온다.
      if (source.readyState === EventSource.CLOSED || fails >= 4) {
        source.close();
        setMode("poll");
      }
    };
    return () => source.close();
  }, [code, mode, nonce]);

  useEffect(() => {
    if (mode !== "poll") return;
    let alive = true;
    const run = async () => {
      try {
        const res = await fetch(`/api/trees/${code}/live?once=1`, { cache: "no-store" });
        const data = await res.json();
        if (!alive) return;
        if (!res.ok) {
          setError(data.error ?? "잠시 후 다시 시도해 주세요.");
          return;
        }
        setError("");
        setTree(data.tree);
        setMe(data.me);
      } catch {
        // 와이파이가 잠깐 끊겨도 다음 차례에 다시 묻는다.
      }
    };
    void run();
    const timer = setInterval(run, 2000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [code, mode, nonce]);

  return { tree, me, error, reconnect: () => setNonce((n) => n + 1) };
}
