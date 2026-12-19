"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useState, useSyncExternalStore } from "react";
import { BirthStep } from "@/components/start/BirthStep";
import { Button, Card, ELEMENTS, ELEMENT_ORDER, ElementIcon, Gap, LinkButton, Screen, Tag, Title } from "@/components/ui";
import type { JoinInput, LiveMe, Member, SeatSpot, TreeJoinResult, TreeLive } from "@/shared/types";
import { josa } from "./josa";
import { SeatStep } from "./SeatStep";
import { useTreeLive } from "./useTreeLive";

const noop = () => () => {};
const useOrigin = () => useSyncExternalStore(noop, () => location.origin, () => "");

type Step = "view" | "birth" | "seat";

/** 내 트리. 주인, 처음 온 사람, 기다리는 사람, 걸린 사람에 따라 화면이 바뀐다. seatMode는 발표장 QR로 들어온 경우 */
export function TreeScreen({ code, seatMode }: { code: string; seatMode: boolean }) {
  const { tree, me: liveMe, error, reconnect } = useTreeLive(code);
  const [step, setStep] = useState<Step>("view");
  const [draft, setDraft] = useState<JoinInput | null>(null);
  const [busy, setBusy] = useState(false);
  const [joinError, setJoinError] = useState("");
  /** demo는 서버가 나를 기억하지 않아서 걸린 결과를 여기에 둔다 */
  const [demoMe, setDemoMe] = useState<LiveMe | null>(null);
  /** 방금 걸렸다. 새 연결이 내 상태를 줄 때까지 "처음 온 사람" 화면을 보여주지 않는다 */
  const [joined, setJoined] = useState(false);
  const me = demoMe ?? liveMe;

  const submit = async (value: JoinInput, seat: SeatSpot | null) => {
    setBusy(true);
    setJoinError("");
    try {
      // 생일은 본문으로만 보낸다.
      const res = await fetch(`/api/trees/${code}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...value, seat }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const result = data as TreeJoinResult;
      if (tree?.demo && result.pair) {
        setDemoMe({ status: "in", pair: result.pair, rank: 1, seat, seatLost: false });
      }
      reconnect(); // 새 쿠키로 다시 붙어야 내 대기 순서가 온다.
      setJoined(true);
      setStep("view");
    } catch (e) {
      setJoinError((e instanceof Error && e.message) || "잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  if (!tree || !me) {
    return (
      <Screen tone="night">
        <Gap />
        <p className="text-center font-jua text-xl">{error || "트리를 불러오는 중이에요"}</p>
        <Gap />
      </Screen>
    );
  }

  if (step === "birth" || (step === "seat" && !draft)) {
    return (
      <BirthStep
        busy={busy}
        error={joinError}
        onDone={(value) => {
          setDraft(value);
          if (seatMode) {
            setJoinError("");
            setStep("seat");
          } else void submit(value, null);
        }}
      />
    );
  }
  if (step === "seat" && draft) {
    return <SeatStep guests={tree.guests} busy={busy} error={joinError} onDone={(seat) => submit(draft, seat)} />;
  }

  if (joined && me.status === "visitor") {
    return (
      <Screen tone="night">
        <Gap />
        <p className="animate-pulse text-center font-jua text-xl">불을 켜는 중이에요</p>
        <Gap />
      </Screen>
    );
  }

  switch (me.status) {
    case "owner":
      return <OwnerView tree={tree} />;
    case "waiting":
      return <WaitingView tree={tree} me={me} />;
    case "in":
      return <InView tree={tree} me={me} />;
    case "full":
      return (
        <Screen tone="night">
          <Gap />
          <ElementIcon element="snow" size={120} expression="sulky" />
          <Title className="text-center">자리가 다 찼어요</Title>
          <p className="text-center">{tree.capacity - 1}명이 먼저 불을 켰어요. 순위는 함께 볼 수 있어요.</p>
          <Gap />
          <Ranking tree={tree} />
          <LinkButton variant="gold" href="/start?tree=new">
            나도 트리 만들기
          </LinkButton>
        </Screen>
      );
    default:
      return <VisitorView tree={tree} seatMode={seatMode} onJoin={() => setStep("birth")} />;
  }
}

function VisitorView({ tree, seatMode, onJoin }: { tree: TreeLive; seatMode: boolean; onJoin: () => void }) {
  return (
    <Screen tone="night">
      <Title className="text-center">
        {seatMode ? (
          <>
            이 방에 내 인연이
            <br />
            있을까요?
          </>
        ) : (
          `${tree.owner.nickname}님이 인연을 찾고 있어요`
        )}
      </Title>
      <Lit tree={tree} />
      <p className="text-center">나는 {tree.owner.nickname}님과 무슨 커플일까요?</p>
      <Gap />
      {tree.queue.length > 0 && (
        <p className="text-center text-note text-white/70">지금 {tree.queue.length}명이 입장을 기다려요</p>
      )}
      <Button variant="gold" onClick={onJoin}>
        걸려보기
      </Button>
      <p className="text-center text-note text-white/70">생일만 넣으면 돼요 · 앱 설치 없음 · 재미로 보는 궁합</p>
    </Screen>
  );
}

/** 걸린 사람들 캐릭터를 모아 보여준다 */
function Lit({ tree }: { tree: TreeLive }) {
  return (
    <Card className="flex flex-col items-center gap-2 bg-white/10 text-white shadow-none">
      <div className="flex flex-wrap justify-center gap-0.5">
        <ElementIcon element={tree.owner.element} size={44} expression="proud" />
        {tree.guests.slice(-23).map((g) => (
          <span key={g.id} className="[&>img]:size-8">
            <ElementIcon element={g.element} />
          </span>
        ))}
      </div>
      <p className="text-sm">
        <b className="font-jua text-lg text-gold">{tree.guests.length}명</b>이 불을 켰어요
      </p>
    </Card>
  );
}

function WaitingView({ tree, me }: { tree: TreeLive; me: Extract<LiveMe, { status: "waiting" }> }) {
  const total = tree.queue.length;
  const done = total ? (total - me.ahead) / total : 1;
  return (
    <Screen tone="night">
      <Gap />
      <div className="flex flex-col items-center gap-2 text-center">
        <Tag className="animate-pulse">입장 대기 중</Tag>
        <p className="font-jua text-[64px] leading-none text-gold">{me.ahead + 1}</p>
        <p className="font-jua text-xl">번째로 들어가요</p>
        <p className="text-note text-white/70">
          {me.ahead === 0 ? "곧 들어가요. 화면을 켜두세요." : `내 앞에 ${me.ahead}명이 있어요`}
        </p>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${done * 100}%` }} />
      </div>
      <ol className="flex flex-col gap-1 text-sm">
        {/* 내 바로 앞 세 명과 나만 보여준다 */}
        {tree.queue.slice(Math.max(0, me.ahead - 3), me.ahead + 1).map((q, k) => (
          <li
            key={q.turn}
            className={`flex gap-2 rounded-lg px-3 py-1.5 ${q.turn === me.turn ? "bg-gold font-bold text-ink" : "bg-white/10"}`}
          >
            <b className="w-6">{Math.max(0, me.ahead - 3) + k + 1}</b>
            {q.nickname}
            {q.turn === me.turn && <span className="ml-auto">나</span>}
          </li>
        ))}
      </ol>
      <Gap />
      <p className="text-center text-note text-white/70">대기 번호 {me.turn} · 차례가 되면 저절로 바뀌어요</p>
    </Screen>
  );
}

function InView({ tree, me }: { tree: TreeLive; me: Extract<LiveMe, { status: "in" }> }) {
  const { pair } = me;
  const mine = ELEMENTS[pair.b.element].name;
  return (
    <Screen tone="red">
      <div className="flex flex-col items-center gap-1 text-center">
        <Tag>
          {tree.guests.length}명 중 {me.rank}위
        </Tag>
        <div className="flex">
          <ElementIcon element={pair.a.element} size={96} expression="shy" />
          <ElementIcon element={pair.b.element} size={96} expression="proud" />
        </div>
        <h1 className="text-[34px]">{pair.coupleName}</h1>
        <p>
          {pair.a.nickname} × {pair.b.nickname}, <b className="font-jua text-2xl text-gold">{pair.score}점</b>
        </p>
      </div>
      {me.seat && (
        <Card className="text-center">
          <b>
            {me.seat.team}조 {me.seat.seat}번에 {josa(mine, "이", "가")} 켜졌어요
          </b>
          <p className="text-note text-sub">앞의 큰 화면을 봐주세요</p>
        </Card>
      )}
      {me.seatLost && (
        <Card className="text-center text-note">고른 자리를 다른 분이 먼저 골라서, 자리 없이 걸었어요.</Card>
      )}
      <Matchmaker guests={tree.guests} me={pair.b} />
      <Card className="flex flex-col gap-1 text-sm">
        <p>
          <b className="text-pine">끌리는 이유</b> {pair.goodReason}
        </p>
        <p>
          <b className="text-red">부딪히는 이유</b> {pair.badReason}
        </p>
      </Card>
      <LinkButton variant="gold" href={`/report/${tree.code}/${pair.pairId}`}>
        결과지 보기
      </LinkButton>
      <Ranking tree={tree} mine={pair.pairId} />
      <p className="text-center text-note">내 친구 중에는 누가 잘 맞을까요?</p>
      <LinkButton variant="white" href="/start?tree=new">
        나도 트리 만들기
      </LinkButton>
    </Screen>
  );
}

function OwnerView({ tree }: { tree: TreeLive }) {
  const origin = useOrigin();
  const link = `${origin}/tree/${tree.code}`;
  const [copied, setCopied] = useState(false);
  return (
    <Screen tone="night">
      <Title>{tree.name}</Title>
      <Lit tree={tree} />
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-white p-2">{origin && <QRCodeSVG value={`${link}?seat=1`} size={96} />}</div>
        <p className="text-sm">
          발표장에서는 이 QR이나 발표 화면을 띄워요.
          <br />
          인스타에는 링크를 붙여요.
        </p>
      </div>
      <Button
        variant="gold"
        onClick={async () => {
          await navigator.clipboard?.writeText(link).catch(() => {});
          setCopied(true);
        }}
      >
        {copied ? "링크를 복사했어요" : "트리 링크 복사"}
      </Button>
      <LinkButton variant="white" href={`/tree/${tree.code}/stage`} target="_blank">
        발표 화면 열기
      </LinkButton>
      <Ranking tree={tree} />
    </Screen>
  );
}

/**
 * 산타의 중매. 같은 트리에 걸린 사람 중 나와 서로 살리는 기운(상생)인 사람을 자리와 함께 알려준다.
 * 발표장 QR로 온 사람은 자리가 있고, 인스타 링크로 온 사람은 이름만 나온다.
 * ponytail: 사물만 보고 고른다. 점수로 고르려면 lib/db/live.ts가 사람마다 기운 개수를 읽어야 한다.
 */
export function Matchmaker({ guests, me }: { guests: (Member & { seat?: SeatSpot | null })[]; me: Member }) {
  const i = ELEMENT_ORDER.indexOf(me.element);
  // 먼저 걸린 사람, 그중 자리가 있는 사람을 고른다. 사람이 더 들어와도 바뀌지 않는다.
  const pick = (offset: number) => {
    const same = guests.filter((g) => g.id !== me.id && g.element === ELEMENT_ORDER[(i + offset) % 5]);
    return same.find((g) => g.seat) ?? same[0];
  };
  // 순서에서 내 앞 사물이 나를 살리고, 내 뒤 사물은 내가 살린다.
  const rows = [
    { label: "나를 살려주는 사람", color: "text-pine", guest: pick(4) },
    { label: "내가 살려주는 사람", color: "text-red", guest: pick(1) },
  ].flatMap((r) => (r.guest ? [{ ...r, guest: r.guest }] : []));

  return (
    <Card className="flex flex-col gap-1 text-sm">
      <b>산타의 중매 · 여기서 만난 내 인연</b>
      {rows.length ? (
        rows.map(({ label, color, guest }) => (
          <p key={label} className="flex items-center gap-1.5">
            <ElementIcon element={guest.element} size={28} />
            <span>
              <b className={color}>{label}</b>{" "}
              {guest.seat ? `${guest.seat.team}조 ${guest.seat.seat}번 자리의 ` : ""}
              <b>{guest.nickname}</b>님
            </span>
          </p>
        ))
      ) : (
        <p>아직 내 인연이 안 왔어요. 사람이 더 들어오면 여기에 알려드려요.</p>
      )}
      <p className="text-note text-sub">서로 살리는 기운으로 골랐어요. 가서 인사해 보세요 · 재미로 보는 인연</p>
    </Card>
  );
}

/** 걸린 사람 전원의 순위. 누구에게나 보인다. 누르면 결과지 */
function Ranking({ tree, mine }: { tree: TreeLive; mine?: string }) {
  if (!tree.ranking.length) return null;
  return (
    <Card className="flex flex-col gap-1 p-2">
      <b className="px-1.5 pt-1 text-sm">{tree.owner.nickname}님과의 궁합 순위</b>
      <ol className="flex max-h-80 flex-col overflow-y-auto">
        {tree.ranking.map((p, i) => (
          <li key={p.pairId}>
            <Link
              href={`/report/${tree.code}/${p.pairId}`}
              className={`flex items-center gap-2 rounded-lg px-1.5 py-1 text-sm ${p.pairId === mine ? "bg-pink font-bold" : ""}`}
            >
              <b className="w-7 text-right">{i + 1}</b>
              <ElementIcon element={p.b.element} size={28} />
              <span className="min-w-0 flex-1 truncate">
                {p.b.nickname} <span className="text-sub">· {p.coupleName}</span>
              </span>
              <b className="text-red">{p.score}</b>
            </Link>
          </li>
        ))}
      </ol>
      <p className="px-1.5 pb-1 text-note text-sub">재미로 보는 궁합이에요</p>
    </Card>
  );
}
