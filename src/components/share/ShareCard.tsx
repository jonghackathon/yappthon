"use client";

import { useEffect, useState } from "react";
import { Button, ElementIcon, Screen } from "@/components/ui";
import { mockRoom } from "@/shared/mock";

/** 6. 스토리에 올리기. 카드에는 친구 이름 없이 커플 이름만 넣는다. */
export function ShareCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  // TODO: 실제 방이면 GET /api/rooms/{code} 의 top[0] 을 쓴다.
  const best = mockRoom.top[0];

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
      <div className="mx-auto flex h-[290px] w-[170px] flex-col items-center justify-center gap-2 rounded-[20px] bg-red p-3.5 text-center text-white">
        <span className="font-jua text-xl leading-tight">
          크리스마스에
          <br />
          붙여놔야 할 두 사람
        </span>
        <div className="flex">
          <ElementIcon element={best.a.element} size={44} />
          <ElementIcon element={best.b.element} size={44} />
        </div>
        <b className="font-jua text-lg">{best.coupleName}</b>
        <span className="rounded-lg bg-white px-2 py-1 text-[13px] text-deep">링크 스티커 자리</span>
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
