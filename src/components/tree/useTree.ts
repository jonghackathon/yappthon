"use client";

import { useCallback, useEffect, useState } from "react";
import type { TreeView } from "@/shared/types";

export type TreeLoad =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error" }
  | { status: "ok"; tree: TreeView };

/** GET /api/trees/{code} 를 5초마다 다시 부른다. demo 는 한 번만 부른다. */
export function useTree(code: string) {
  const [load, setLoad] = useState<TreeLoad>({ status: "loading" });

  const reload = useCallback(async () => {
    try {
      const res = await fetch(`/api/trees/${encodeURIComponent(code)}`, { cache: "no-store" });
      if (res.status === 404) return setLoad({ status: "missing" });
      if (!res.ok) throw new Error(String(res.status));
      setLoad({ status: "ok", tree: (await res.json()) as TreeView });
    } catch {
      // 한 번 불러온 뒤에 잠깐 끊긴 것은 화면을 바꾸지 않는다
      setLoad((prev) => (prev.status === "ok" ? prev : { status: "error" }));
    }
  }, [code]);

  useEffect(() => {
    let alive = true;
    const tick = () => {
      if (alive && document.visibilityState === "visible") void reload();
    };
    const first = setTimeout(() => void reload(), 0);
    const id = code === "demo" ? undefined : setInterval(tick, 5000);
    return () => {
      alive = false;
      clearTimeout(first);
      clearInterval(id);
    };
  }, [code, reload]);

  return { load, reload };
}
