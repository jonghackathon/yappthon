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
      <div className="mt-3.5 flex flex-col items-center gap-2 text-center">
        <h1 className="text-[36px] tracking-wide [text-shadow:0_2px_0_rgba(255,255,255,0.9)]">
          <span className="text-red">안</span>
          <span className="text-pine">산</span>
          <span className="text-red">잘</span>
          <span className="text-pine">부</span>
        </h1>
        <p className="text-sub font-medium">
          <span className="font-bold text-red">안</span>녕하세요
          <span className="font-bold text-pine">산</span>타입니다
          <span className="font-bold text-red">잘</span>
          <span className="font-bold text-pine">부</span>탁드려요
        </p>
      </div>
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
      <LinkButton href="/start?tree=new" variant="white">
        내 트리 만들기
      </LinkButton>
      <p className="text-center text-[13px] text-sub">1분이면 돼요 · 로그인 없음</p>
    </Screen>
  );
}
