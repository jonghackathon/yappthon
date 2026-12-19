import { StartFlow } from "@/components/start/StartFlow";

/** 2. 생일 입력 → 3. 솔로 사유 진단서 → 4. 처량한 계획 */
export default async function StartPage({ searchParams }: PageProps<"/start">) {
  const { room, make } = await searchParams;
  return <StartFlow room={typeof room === "string" ? room : null} makeTree={make === "tree"} />;
}
