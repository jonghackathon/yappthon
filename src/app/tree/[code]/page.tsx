import { TreeScreens } from "@/components/tree/TreeScreens";

/** 내 트리 / 스토리 링크로 들어옴 / 걸렸어요. 보는 사람에 따라 한 주소에서 나뉜다. */
export default async function TreePage({ params, searchParams }: PageProps<"/tree/[code]">) {
  const { code } = await params;
  const { as } = await searchParams;
  // ?as=owner|guest|visitor|empty 는 demo 트리에서만 쓴다. 세 화면을 미리 보기 위한 것이다.
  return <TreeScreens code={code} demoAs={code === "demo" && typeof as === "string" ? as : null} />;
}
