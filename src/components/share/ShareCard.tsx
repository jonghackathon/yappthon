"use client";

import { useEffect, useState } from "react";
import { Button, ElementIcon, Screen } from "@/components/ui";
import { useRoom } from "@/components/room/useRoom";

/** 6. 스토리에 올리기. 카드에는 친구 이름 없이 커플 이름만 넣는다. */
export function ShareCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  // 이 방의 1위를 보여준다. demo 방이면 가짜 데이터가 온다.
  const best = useRoom(code).room?.top[0];

  const url = () => `${location.origin}/room/${code}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    // 화면에 들어오면 바로 주소를 복사한다.
    navigator.clipboard?.writeText(url()).then(
      () => setCopied(true),
      () => setCopied(false),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const share = async () => {
    // TODO: 1080×1920 카드 이미지를 만들어 files 로 넘긴다.
    if (navigator.share) await navigator.share({ url: url() }).catch(() => {});
    else await copy();
  };

  return (
    <Screen tone="night">
      <h1 className="text-center text-[23px]">{copied ? "링크를 복사했어요!" : "스토리에 올려요"}</h1>
      {/* 스토리와 같은 9:16 비율. 커플 이름을 가장 크게 보여준다. */}
      <div className="mx-auto flex aspect-[9/16] w-[64%] flex-col items-center gap-2 rounded-card bg-red p-4 text-center text-white shadow-sticker">
        <span className="mt-3 whitespace-nowrap font-jua text-lg leading-tight">
          크리스마스에
          <br />
          붙여놔야 할 두 사람
        </span>
        <div className="flex-1" />
        {best && (
          <>
            <div className="flex">
              <ElementIcon element={best.a.element} size={84} expression="shy" />
              <ElementIcon element={best.b.element} size={84} expression="shy" />
            </div>
            <b className="font-jua text-[30px] leading-tight">{best.coupleName}</b>
          </>
        )}
        <div className="flex-1" />
      </div>
      <p className="text-center text-[13px]">
        스토리에서 링크 스티커를 고르고
        <br />
        붙여넣기만 하면 돼요
      </p>
      <Button variant="gold" onClick={share}>
        인스타에 올리기
      </Button>
      <div className="flex gap-2">
        <Button variant="white" disabled>
          이미지 저장
        </Button>
        <Button variant="white" onClick={copy}>
          링크 복사
        </Button>
      </div>
    </Screen>
  );
}
