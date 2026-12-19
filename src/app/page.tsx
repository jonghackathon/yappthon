"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Gap, LinkButton, Screen, SnowCap } from "@/components/ui";
import type { UserProfile } from "@/shared/types";

const LEAVE_MS = 850;

/** 1. 시작 */
export default function Home() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user as UserProfile);
      })
      .catch(() => {});
  }, []);

  const navigate = (href: string) => {
    if (leaving) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    setLeaving(true);
    window.setTimeout(() => {
      router.push(href);
    }, LEAVE_MS);
  };

  return (
    <Screen tone="cream" snow>
      {user && (
        <div className="flex items-center justify-between rounded-2xl border border-pink/70 bg-white/90 px-3.5 py-2 text-xs shadow-xs">
          <span className="truncate font-bold text-ink">{user.nickname}님 환영해요</span>
          <div className="flex shrink-0 items-center gap-2.5">
            <Link href="/my" className="font-bold text-pine underline underline-offset-2">
              내 트리
            </Link>
            <Link href="/match" className="font-bold text-red underline underline-offset-2">
              사주 매칭
            </Link>
          </div>
        </div>
      )}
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
      <Button onClick={() => navigate("/match")} disabled={leaving} className="relative">
        <SnowCap />
        나는 왜 솔로일까?
      </Button>
      {/* 처음 온 사람이 고민하지 않게 로그인은 버튼이 아니라 작은 글씨로 둔다. */}
      {!user && (
        <p className="text-center text-[13px] text-sub">
          이미 트리가 있나요?{" "}
          <button
            type="button"
            onClick={() => navigate("/match?mode=login")}
            disabled={leaving}
            className="min-h-9 px-1 font-bold text-red underline underline-offset-4"
          >
            로그인
          </button>
        </p>
      )}
      {/* 혼자 들어온 사람도 여러 명이 걸린 트리를 볼 수 있게 한다. */}
      <LinkButton href="/tree/demo" variant="text">
        사람들이 걸린 데모 트리 구경하기
      </LinkButton>
    </Screen>
  );
}
