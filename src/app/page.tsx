"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Gap, LinkButton, Screen, SnowCap } from "@/components/ui";

const LEAVE_MS = 850;

/** 1. 시작 */
export default function Home() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  const handleStart = () => {
    if (leaving) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push("/start");
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      router.push("/start");
    }, LEAVE_MS);
  };

  return (
    <Screen tone="cream" snow>
      <h1 className="mt-3.5 flex justify-center">
        {/* Jua 글자 모양을 도형으로 뽑아 만든 그림이라 글꼴이 늦게 떠도 모양이 같아요. */}
        <Image
          src="/assets/title.svg"
          alt="안산잘부. 안녕하세요 산타입니다 잘 부탁드립니다"
          width={520}
          height={236}
          priority
          className="h-auto w-full max-w-[340px]"
        />
      </h1>
      <Gap />
      <div className="flex justify-center">
        <Image
          src="/assets/sleigh.svg"
          alt="썰매 탄 산타"
          width={227}
          height={160}
          priority
          className={`drop-shadow-[0_12px_14px_rgba(58,20,32,0.16)] ${
            leaving ? "animate-santa-leave" : "animate-santa-enter"
          }`}
        />
      </div>
      <Gap />
      <Button onClick={handleStart} disabled={leaving} className="relative">
        <SnowCap />
        나는 왜 솔로일까?
      </Button>
      <p className="text-center text-[13px] text-sub">1분이면 돼요 · 로그인 없음</p>
      {/* 혼자 들어온 사람도 여러 명이 걸린 트리를 볼 수 있게 한다. */}
      <LinkButton href="/tree/demo" variant="text">
        사람들이 걸린 데모 트리 구경하기
      </LinkButton>
    </Screen>
  );
}
