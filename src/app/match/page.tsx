import type { Metadata } from "next";
import { MatchScreen } from "@/components/match/MatchScreen";

export const metadata: Metadata = {
  title: "산타의 사주 매칭",
  description: "사주 궁합이 잘 맞는 인연을 추천받고, 양쪽 수락 시 연락처를 교환해 보세요.",
};

export default async function MatchPage({ searchParams }: PageProps<"/match">) {
  const { mode } = await searchParams;
  return <MatchScreen initialMode={mode === "login" ? "login" : "signup"} />;
}
