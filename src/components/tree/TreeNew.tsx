"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Btn, Gap, LinkBtn, Obj, Screen } from "@/components/room/Parts";
import "./tree.css";

/** 시작 흐름이 sessionStorage에 넣어 둔 JoinInput으로 POST /api/trees 를 부르고 내 트리로 간다. */
export function TreeNew() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // /start?tree=new 로 왔으면 treeJoin:new, 방 만들기 화면에서 넘어왔으면 joinInput 에 들어 있다.
    const key = sessionStorage.getItem("treeJoin:new") ? "treeJoin:new" : "joinInput";
    const raw = sessionStorage.getItem(key);
    if (!raw) return router.replace("/start?tree=new");
    (async () => {
      try {
        // 생일은 본문으로만 보낸다.
        const res = await fetch("/api/trees", { method: "POST", headers: { "Content-Type": "application/json" }, body: raw });
        const data = await res.json().catch(() => null);
        if (!res.ok || typeof data?.code !== "string") {
          throw new Error(res.status < 500 && typeof data?.error === "string" ? data.error : "");
        }
        sessionStorage.removeItem(key);
        router.replace(`/tree/${data.code}`);
      } catch (e) {
        setError((e instanceof Error && e.message) || "트리를 만들지 못했어요. 잠시 뒤에 다시 해 주세요.");
      }
    })();
  }, [router]);

  return (
    <Screen tone="night">
      <Gap />
      <div className="flex flex-col items-center gap-2 text-center">
        <Obj element="tree" size={110} />
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <h1 role="status" className="tr-blink text-[23px]">
            트리를 세우는 중이에요
          </h1>
        )}
      </div>
      <Gap />
      {error && (
        <>
          <Btn v="gold" onClick={() => location.reload()}>
            다시 해보기
          </Btn>
          <LinkBtn href="/start?tree=new" v="white">
            처음부터 다시 하기
          </LinkBtn>
          <LinkBtn href="/tree/demo" v="text">
            데모 트리 먼저 보기
          </LinkBtn>
        </>
      )}
    </Screen>
  );
}
