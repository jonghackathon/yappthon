"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, ElementIcon, Gap, LinkButton, Screen, Title } from "@/components/ui";
import type { MyTree, MyTrees } from "@/shared/types";

type State = { status: "loading" } | { status: "guest" } | { status: "error" } | { status: "ok"; trees: MyTrees };

/** 내 트리 모아보기. 내가 만든 트리와 내가 걸린 트리를 한곳에서 본다. 회원만 쓴다. */
export function MyTreesScreen() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    fetch("/api/me/trees", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return setState({ status: "guest" });
        if (!r.ok) return setState({ status: "error" });
        setState({ status: "ok", trees: (await r.json()) as MyTrees });
      })
      .catch(() => setState({ status: "error" }));
  }, []);

  return (
    <Screen tone="cream">
      <Title className="mt-2">내 트리</Title>

      {state.status === "loading" && <p className="text-center text-sub">트리를 불러오는 중이에요...</p>}

      {state.status === "error" && (
        <p className="text-center text-sub">트리를 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>
      )}

      {state.status === "guest" && (
        <>
          <p className="text-center text-sub">로그인하면 내가 만든 트리와 걸린 트리를 모아 볼 수 있어요.</p>
          <Gap />
          <LinkButton href="/match?mode=login">로그인하기</LinkButton>
          <LinkButton href="/match" variant="white">
            가입하고 내 트리 만들기
          </LinkButton>
        </>
      )}

      {state.status === "ok" && (
        <>
          <Section title="내가 만든 트리" trees={state.trees.made} empty="아직 만든 트리가 없어요." />
          <Section title="내가 걸린 트리" trees={state.trees.joined} empty="아직 걸린 트리가 없어요. 친구 트리 링크를 받아 걸려 보세요." />
          <Gap />
          {/* 만든 트리가 없으면 바로 만들 수 있게 한다. */}
          {state.trees.made.length === 0 ? (
            <LinkButton href="/start?tree=new">내 트리 만들기</LinkButton>
          ) : (
            <LinkButton href={`/tree/${state.trees.made[0].code}`}>내 트리 보러 가기</LinkButton>
          )}
        </>
      )}

      <LinkButton href="/" variant="text">
        처음으로
      </LinkButton>
    </Screen>
  );
}

function Section({ title, trees, empty }: { title: string; trees: MyTree[]; empty: string }) {
  return (
    <section className="grid gap-2">
      <b className="text-[15px]">{title}</b>
      {trees.length === 0 ? (
        <p className="text-[13px] text-sub">{empty}</p>
      ) : (
        trees.map((t) => (
          <Link key={t.code} href={`/tree/${t.code}`}>
            <Card className="flex items-center gap-3 py-3">
              <ElementIcon element={t.owner.element} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{t.name}</p>
                <p className="text-[13px] text-sub">
                  {t.role === "owner" ? "내 트리" : `${t.owner.nickname}님 트리`} · {t.count}명 걸려 있어요
                </p>
              </div>
              <span className="text-sub">›</span>
            </Card>
          </Link>
        ))
      )}
    </section>
  );
}
