"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import type { RankedPair, TreeView } from "@/shared/types";
import { Btn, Card, DemoBadge, ELEMENT_NAME, Gap, LinkBtn, Obj, Screen, Tag } from "@/components/room/Parts";
import { TreeArt } from "./TreeArt";
import { Matchmaker } from "./TreeScreen";
import { useTree } from "./useTree";
import "./tree.css";

type Join = { status: "idle" } | { status: "busy" } | { status: "error"; message: string } | { status: "done" };

const reportHref = (code: string, pairId: string) => `/report/${encodeURIComponent(code)}/${encodeURIComponent(pairId)}`;

/** /tree/[code] 하나의 주소에서 보는 사람(주인, 처음 온 사람, 걸린 사람)에 따라 화면을 나눈다. */
export function TreeScreens({ code, demoAs }: { code: string; demoAs: string | null }) {
  const { load, reload } = useTree(code);
  const [join, setJoin] = useState<Join>({ status: "idle" });
  const pending = useRef<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // 시작 흐름(/start?tree=코드)을 마치고 돌아왔으면 넣어 둔 값으로 트리에 건다.
  useEffect(() => {
    const key = `treeJoin:${code}`;
    const raw = pending.current ?? sessionStorage.getItem(key);
    if (!raw) return;
    // 두 번 보내지 않게 먼저 지우고, 실패하면 다시 해볼 수 있게 들고 있는다.
    sessionStorage.removeItem(key);
    pending.current = null;
    // 개발 모드에서는 이 효과가 두 번 돌아서, 정리 함수로 결과를 막으면 화면이 멈춘다. 그래서 막지 않는다.
    (async () => {
      setJoin({ status: "busy" });
      try {
        // 생일은 본문으로만 보낸다.
        const res = await fetch(`/api/trees/${encodeURIComponent(code)}/members`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: raw,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(res.status < 500 && typeof data?.error === "string" ? data.error : "");
        // 사람이 몰리면 대기 줄에 선다. 들어갈 때까지 "트리에 거는 중"을 보여준다. 트리를 다시 부르면 줄이 줄어든다.
        for (let i = 0; data?.status === "waiting" && i < 60; i += 1) {
          await new Promise((r) => setTimeout(r, 1000));
          const view = await fetch(`/api/trees/${encodeURIComponent(code)}`, { cache: "no-store" })
            .then((r) => r.json())
            .catch(() => null);
          if (view?.viewer === "guest") break;
        }
        await reload();
        setJoin({ status: "done" });
      } catch (e) {
        pending.current = raw;
        setJoin({ status: "error", message: (e instanceof Error && e.message) || "트리에 걸지 못했어요. 잠시 뒤에 다시 해 주세요." });
      }
    })();
  }, [code, reload, attempt]);

  if (load.status !== "ok" || join.status === "busy") {
    const failed = load.status === "missing" || load.status === "error";
    return (
      <Screen tone="night">
        <Gap />
        <div className="flex flex-col items-center gap-2 text-center">
          <Obj element="tree" size={110} />
          {failed ? (
            <p role="alert">
              {load.status === "missing" ? "트리를 찾지 못했어요." : "트리를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요."}
            </p>
          ) : (
            <h1 role="status" className="tr-blink text-[23px]">
              {join.status === "busy" ? "트리에 거는 중이에요" : "트리를 불러오는 중이에요"}
            </h1>
          )}
        </div>
        <Gap />
        {load.status === "error" && (
          <Btn v="gold" onClick={() => void reload()}>
            다시 불러오기
          </Btn>
        )}
        {failed && (
          <LinkBtn href="/tree/demo" v={load.status === "missing" ? "gold" : "text"}>
            데모 트리 보기
          </LinkBtn>
        )}
      </Screen>
    );
  }

  const tree = preview(load.tree, demoAs);
  const demo = tree.code === "demo";
  const joinError = join.status === "error" && (
    <Card className="!bg-pink">
      <p role="alert" className="text-[13px] text-deep">
        {join.message}
      </p>
      <Btn className="mt-2" onClick={() => setAttempt((n) => n + 1)}>
        다시 걸어보기
      </Btn>
    </Card>
  );

  if (tree.viewer === "owner") return <Owner tree={tree} demo={demo} />;
  if (tree.viewer === "guest" && tree.myPair) return <Guest tree={tree} pair={tree.myPair} demo={demo} fresh={join.status === "done"} />;
  return <Visitor tree={tree} demo={demo} notice={joinError} />;
}

/** demo 트리에서만 ?as= 로 세 화면을 바꿔 본다. */
function preview(tree: TreeView, as: string | null): TreeView {
  if (tree.code !== "demo" || !as) return tree;
  if (as === "owner") return { ...tree, viewer: "owner", myPair: null };
  if (as === "visitor") return { ...tree, viewer: "visitor", myPair: null };
  if (as === "empty") return { ...tree, viewer: "owner", myPair: null, guests: [], ranking: [] };
  if (as === "full") {
    // 자리보다 많이 걸렸을 때의 모습
    const pairs = Array.from({ length: 15 }, (_, i) => {
      const base = tree.ranking[i % tree.ranking.length];
      return { ...base, pairId: `${base.pairId}-${i}`, b: { ...base.b, id: `${base.b.id}-${i}` } };
    });
    return { ...tree, viewer: "owner", myPair: null, guests: pairs.map((p) => p.b), ranking: pairs };
  }
  return tree;
}

function BackBar() {
  const router = useRouter();
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
        className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 font-jua text-sm text-white backdrop-blur-xs transition-transform active:scale-95"
      >
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.5 5L7.5 10l5 5" />
        </svg>
        뒤로
      </button>
      <Link
        href="/match"
        className="inline-flex items-center rounded-full bg-gold px-3.5 py-1.5 font-jua text-sm text-ink shadow-[0_3px_0_#d99b1e] transition-transform active:translate-y-0.5"
      >
        사주 매칭
      </Link>
    </div>
  );
}

function Count({ tree }: { tree: TreeView }) {
  return (
    <div className="text-center">
      <Tag>{tree.guests.length ? `${tree.guests.length}명이 걸려 있어요` : "아직 빈 트리예요"}</Tag>
    </div>
  );
}

/** 걸린 사람 전원의 순위. 어느 줄이든 누르면 주인과 그 사람의 결과지로 간다. */
function Ranking({ tree }: { tree: TreeView }) {
  if (!tree.ranking.length) return null;
  const mineId = tree.myPair?.pairId;
  return (
    <>
      <h2 className="mt-2 text-center text-xl">{tree.owner.nickname}님과 잘 맞는 순서</h2>
      {tree.ranking.map((pair, i) => (
        <RankRow key={pair.pairId} n={i + 1} pair={pair} code={tree.code} mine={pair.pairId === mineId} />
      ))}
      <p className="text-center text-[13px]">줄을 누르면 궁합 결과지가 열려요</p>
    </>
  );
}

function RankRow({ n, pair, code, mine }: { n: number; pair: RankedPair; code: string; mine: boolean }) {
  return (
    <Link
      href={reportHref(code, pair.pairId)}
      aria-label={`${pair.a.nickname}님과 ${pair.b.nickname}님의 결과지 보기`}
      className={`flex items-center gap-2 rounded-2xl p-2.5 text-ink active:scale-[0.98] ${n === 1 ? "bg-gold" : "bg-white"} ${
        mine ? "ring-[3px] ring-red" : ""
      }`}
    >
      <b className="w-5 text-center font-jua text-xl">{n}</b>
      <Image
        src={`/characters/char-${pair.b.element}.webp`}
        alt={ELEMENT_NAME[pair.b.element]}
        width={40}
        height={40}
        unoptimized
        className="size-10 shrink-0 rounded-full bg-pink"
      />
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <b className="truncate">
          {pair.b.nickname}
          {mine && " (나)"}
        </b>
        <small className="truncate text-sub">{pair.coupleName}</small>
      </span>
      <b>{pair.score}</b>
    </Link>
  );
}

/** 내 트리 (처음, 걸린 뒤) */
function Owner({ tree, demo }: { tree: TreeView; demo: boolean }) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState("");
  const link = () => `${location.origin}/tree/${tree.code}`;
  const text = () => `내 트리에 걸려볼 사람? 우리 궁합은 몇 점일까요?\n${link()}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const showQr = () => {
    setQr(link());
    dialog.current?.showModal();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 복사가 막힌 브라우저에서는 QR로 주소를 보여준다
      showQr();
    }
  };
  const share = async () => {
    if (navigator.share) await navigator.share({ text: text() }).catch(() => {});
    else await copy();
  };

  return (
    <Screen tone="night">
      <BackBar />
      {demo && <DemoBadge />}
      <h1 className="text-center text-[23px]">{tree.name}</h1>
      <Count tree={tree} />
      <TreeArt tree={tree} />
      {!tree.guests.length && (
        <p className="text-center">
          링크를 스토리에 올려 보세요.
          <br />
          들어온 사람이 장식으로 걸려요.
        </p>
      )}
      <Btn v="gold" onClick={share}>
        내 트리 링크 보내기
      </Btn>
      <div className="flex gap-2">
        <Btn v="white" onClick={copy}>
          {copied ? "복사했어요" : "링크 복사"}
        </Btn>
        <Btn v="white" onClick={showQr}>
          QR 보기
        </Btn>
      </div>
      {/* 바깥(어두운 곳)을 누르면 닫힌다. 안쪽 여백은 div에 둬서 dialog 자신이 눌린 때만 바깥으로 본다 */}
      <dialog
        ref={dialog}
        aria-label="내 트리 QR"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(320px,90vw)] rounded-[20px] bg-white p-0 text-ink backdrop:bg-black/60"
      >
        <div className="flex flex-col items-center gap-3 p-5 text-center">
          <b>카메라로 찍으면 내 트리로 와요</b>
          {qr && <QRCodeSVG value={qr} size={220} fgColor="#3a1420" />}
          <p className="text-[13px] break-all text-sub">{qr}</p>
          <Btn v="gold" onClick={() => dialog.current?.close()}>
            닫기
          </Btn>
        </div>
      </dialog>
      <Ranking tree={tree} />
    </Screen>
  );
}

/** 스토리 링크로 들어옴 */
function Visitor({ tree, demo, notice }: { tree: TreeView; demo: boolean; notice: React.ReactNode }) {
  const [account, setAccount] = useState<{ nickname: string; treeCode: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (demo) return;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user && d.user.treeCode !== tree.code) {
          setAccount({ nickname: d.user.nickname, treeCode: d.user.treeCode });
        }
      })
      .catch(() => {});
  }, [demo, tree.code]);

  const hangWithAccount = async () => {
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await fetch(`/api/trees/${encodeURIComponent(tree.code)}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ useAccount: true }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error);
      window.location.reload();
    } catch (e) {
      setErr((e instanceof Error && e.message) || "선물을 걸지 못했어요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  };

  return (
    <Screen tone="night">
      <BackBar />
      {demo && <DemoBadge />}
      <h1 className="text-center text-[23px]">
        {tree.owner.nickname}님이
        <br />
        인연을 찾고 있어요
      </h1>
      <Count tree={tree} />
      <TreeArt tree={tree} />
      <p className="text-center">나는 이 트리에 무슨 커플로 걸릴까요?</p>
      {notice}
      {err && <p className="text-center text-sm text-gold">{err}</p>}
      {account ? (
        <>
          <Btn v="gold" disabled={busy} onClick={hangWithAccount}>
            {busy ? "선물을 거는 중이에요..." : `🎁 ${account.nickname}님 선물 바로 걸기`}
          </Btn>
          <p className="text-center text-[13px] opacity-85">
            선물을 걸면 {tree.owner.nickname}님 선물도 내 트리에 같이 걸려요!
          </p>
        </>
      ) : (
        <>
          <LinkBtn href={`/start?tree=${encodeURIComponent(tree.code)}`} v="gold">
            걸려보기
          </LinkBtn>
          <p className="text-center text-[13px]">생일만 넣으면 돼요 · 앱 설치 없음</p>
        </>
      )}
      <Ranking tree={tree} />
    </Screen>
  );
}

/** 걸렸어요. 나와 주인의 궁합을 먼저 보여준다. */
function Guest({ tree, pair, demo, fresh }: { tree: TreeView; pair: RankedPair; demo: boolean; fresh: boolean }) {
  const rank = tree.ranking.findIndex((p) => p.pairId === pair.pairId) + 1;
  return (
    <Screen tone="night">
      <BackBar />
      {demo && <DemoBadge />}
      <h1 className="text-center text-[23px]">{fresh ? `${tree.name}에 걸렸어요!` : tree.name}</h1>
      <Count tree={tree} />
      <TreeArt tree={tree} />
      <Card className="flex flex-col gap-1 !bg-gold text-center">
        <b className="text-[13px]">
          {pair.a.nickname}님 × {pair.b.nickname}님
        </b>
        <h2 className="text-[28px]">{pair.coupleName}</h2>
        <p>
          궁합 {pair.score}점{rank >= 1 && rank <= 3 && ` · 지금 ${rank}위예요`}
        </p>
        <p className="text-[13px]">{pair.goodReason}</p>
        <LinkBtn href={reportHref(tree.code, pair.pairId)} className="mt-1.5">
          우리 결과지 보기
        </LinkBtn>
      </Card>
      <Matchmaker guests={tree.guests} me={pair.b} />
      <Ranking tree={tree} />
      <p className="mt-2 text-center">
        이제 내 차례예요.
        <br />
        내 트리에는 누가 걸릴까요?
      </p>
      <LinkBtn href="/match" v="gold">
        내 트리·사주 매칭 보러가기
      </LinkBtn>
      <LinkBtn href="/start?tree=new" v="white">
        로그인 없이 새 트리 만들기
      </LinkBtn>
    </Screen>
  );
}
