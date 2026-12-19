import type { Metadata } from "next";
import { StartFlow } from "@/components/start/StartFlow";

export const metadata: Metadata = {
  title: "산타의 명부 적기",
  description: "닉네임과 생년월일로 나의 크리스마스 사물과 솔로 사유를 진단받아보세요.",
};

/** 2. 생일 입력 → 3. 솔로 사유 진단서 */
export default async function StartPage({ searchParams }: PageProps<"/start">) {
  const { room, tree } = await searchParams;
  return <StartFlow room={typeof room === "string" ? room : null} tree={typeof tree === "string" ? tree : null} />;
}
