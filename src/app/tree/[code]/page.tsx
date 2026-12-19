import type { Metadata } from "next";
import { TreeScreen } from "@/components/tree/TreeScreen";
import { TreeScreens } from "@/components/tree/TreeScreens";

export const metadata: Metadata = {
  title: "크리스마스 트리 궁합",
  description: "내 트리에 걸려볼 사람? 생일 공개 없이 우리 궁합 점수를 확인해 보세요.",
};

/**
 * 내 트리 / 스토리 링크로 들어옴 / 걸렸어요. 보는 사람에 따라 한 주소에서 나뉜다.
 * 발표장 QR은 ?seat=1 이 붙어서 자리 고르기, 입장 대기 줄이 있는 발표용 화면(TreeScreen)으로 간다.
 */
export default async function TreePage({ params, searchParams }: PageProps<"/tree/[code]">) {
  const { code } = await params;
  const { as, seat } = await searchParams;
  if (seat === "1") return <TreeScreen code={code} seatMode />;
  // ?as=owner|guest|visitor|empty 는 demo 트리에서만 쓴다. 세 화면을 미리 보기 위한 것이다.
  return <TreeScreens code={code} demoAs={code === "demo" && typeof as === "string" ? as : null} />;
}
