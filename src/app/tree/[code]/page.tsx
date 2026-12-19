import { TreeScreen } from "@/components/tree/TreeScreen";

/** 내 트리. 발표장 QR은 ?seat=1 이 붙어서 자리 고르기가 나온다. */
export default async function TreePage({ params, searchParams }: PageProps<"/tree/[code]">) {
  const { code } = await params;
  const { seat } = await searchParams;
  return <TreeScreen code={code} seatMode={seat === "1"} />;
}
