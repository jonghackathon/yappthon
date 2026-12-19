"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import type { RankedPair, RoomView } from "@/shared/types";
import { Btn, Card, DemoBadge, Gap, LinkBtn, Obj, Screen, Tag } from "./Parts";
import { useRoom } from "./useRoom";

/** /room/[code] 하나의 주소에서 상태에 따라 19, 20, 22번 화면을 보여준다. */
export function RoomScreens({ code }: { code: string }) {
  const { room, error, demo } = useRoom(code);

  if (!room) {
    return (
      <Screen tone="night">
        <Gap />
        <p className="text-center">{error ? "방을 찾지 못했어요." : "방을 여는 중이에요"}</p>
        {error && <LinkBtn href="/room/demo" v="gold">데모 방 보기</LinkBtn>}
        <Gap />
      </Screen>
    );
  }
  if (!room.joined) return <Join room={room} />;
  if (room.members.length < 3) return <Wait room={room} />;
  return <Rank room={room} demo={demo} />;
}

const invite = async (room: RoomView) => {
  const url = `${location.origin}/room/${room.code}`;
  const text = `우리 중에 크리스마스에 붙여놔야 할 두 사람은?\n${url}`;
  if (navigator.share) await navigator.share({ text }).catch(() => {});
  else await navigator.clipboard?.writeText(text).catch(() => {});
};

/** 19. 단톡방 링크로 들어옴 */
function Join({ room }: { room: RoomView }) {
  return (
    <Screen tone="night">
      <h1 className="text-center text-[23px]">{room.name}</h1>
      <div className="flex flex-wrap justify-center gap-1">
        {room.members.map((m) => (
          <Obj key={m.id} element={m.element} size={52} />
        ))}
      </div>
      <p className="text-center">
        {room.members.length}명이 모였어요.
        <br />
        내가 들어가면 1위가 바뀔까요?
      </p>
      <Gap />
      <LinkBtn href={`/start?room=${encodeURIComponent(room.code)}`} v="gold">
        나도 들어가기
      </LinkBtn>
      <p className="text-center text-[13px]">닉네임과 생일만 넣으면 돼요</p>
    </Screen>
  );
}

/** 20. 3명이 모이면 열려요 */
function Wait({ room }: { room: RoomView }) {
  const left = 3 - room.members.length;
  return (
    <Screen tone="night">
      <Gap />
      <div className="flex flex-col items-center gap-2 text-center">
        <Obj element="bell" size={110} />
        <h1 className="text-[23px]">
          {left === 1 ? "한 명만" : `${left}명만`} 더 오면
          <br />
          순위가 열려요
        </h1>
        <p>지금 {room.members.length}명 · 3명부터 공개</p>
      </div>
      <Gap />
      <Btn v="gold" onClick={() => invite(room)}>
        친구 더 부르기
      </Btn>
      <LinkBtn href="/room/demo" v="text">
        데모 방 먼저 보기
      </LinkBtn>
    </Screen>
  );
}

function RankRow({ n, pair, code }: { n: number; pair: RankedPair; code: string }) {
  // 줄을 누르면 두 사람의 궁합 결과지로 간다
  const link = {
    href: `/report/${encodeURIComponent(code)}/${encodeURIComponent(pair.pairId)}`,
    "aria-label": `${pair.a.nickname}님과 ${pair.b.nickname}님의 결과지 보기`,
  };
  // 1위는 큰 카드로, 점수보다 커플 이름을 크게 보여준다
  if (n === 1) {
    return (
      <Link {...link} className="flex flex-col items-center gap-1 rounded-card bg-gold p-4 text-center shadow-sticker">
        <Tag className="bg-white">1위</Tag>
        <div className="flex">
          <Obj element={pair.a.element} size={92} expression="shy" />
          <Obj element={pair.b.element} size={92} expression="shy" />
        </div>
        <h2 className="text-[30px]">{pair.coupleName}</h2>
        <b>
          {pair.a.nickname} × {pair.b.nickname} · {pair.score}점
        </b>
        <p className="text-note text-sub">{pair.goodReason}</p>
      </Link>
    );
  }
  return (
    <Link {...link} className="flex items-center gap-2 rounded-2xl bg-white p-2.5 shadow-sticker">
      <b className="w-5 text-center font-jua text-xl">{n}</b>
      <div className="flex">
        <Obj element={pair.a.element} size={34} />
        <Obj element={pair.b.element} size={34} />
      </div>
      <span className="flex flex-1 flex-col leading-tight">
        <b>
          {pair.a.nickname} × {pair.b.nickname}
        </b>
        <small className="text-sub">{pair.coupleName}</small>
      </span>
      <b>{pair.score}점</b>
    </Link>
  );
}

/** 22. 케미 순위판. 3위까지만 보여준다. */
function Rank({ room, demo }: { room: RoomView; demo: boolean }) {
  const n = room.members.length;
  return (
    <Screen tone="cream">
      {demo && <DemoBadge />}
      <div className="text-center">
        <Tag>
          {n}명 · {(n * (n - 1)) / 2}쌍 중에서
        </Tag>
      </div>
      <h1 className="text-center text-[23px]">
        크리스마스에
        <br />
        붙여놔야 할 두 사람
      </h1>
      {room.top.slice(0, 3).map((pair, i) => (
        // 순위가 바뀌면 줄이 자리를 바꾸며 움직인다. useRoom의 startTransition과 짝이다.
        <ViewTransition key={`${pair.a.id}-${pair.b.id}`}>
          <RankRow n={i + 1} pair={pair} code={room.code} />
        </ViewTransition>
      ))}
      {room.myBest && (
        <Card className="mt-1 bg-sky">
          <b className="text-[13px]">나와 제일 잘 맞는 사람</b>
          <p>
            {/* TODO: RoomView에 내 id가 없어 b를 상대로 본다. D와 맞춘다. */}
            {room.myBest.b.nickname}, 우리 둘은 {room.myBest.coupleName}
          </p>
        </Card>
      )}
      <Gap />
      <LinkBtn href={`/mission/${room.code}`}>1위에게 온 산타의 미션 보기</LinkBtn>
      <div className="flex gap-2">
        <LinkBtn href={`/share/${room.code}`} v="white">
          순위 올리기
        </LinkBtn>
        <Btn v="white" onClick={() => invite(room)}>
          친구 더 부르기
        </Btn>
      </div>
    </Screen>
  );
}
