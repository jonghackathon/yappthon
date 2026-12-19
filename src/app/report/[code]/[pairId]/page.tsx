import type { Metadata } from "next";
import { ReportScreen } from "@/components/report/ReportScreen";

export const metadata: Metadata = {
  title: "사주 궁합 결과지",
  description: "만세력으로 풀어낸 두 사람의 크리스마스 사주 궁합 결과지예요.",
};

/** 궁합 결과지. 넘겨 보는 짧은 이야기로 보여준다. */
export default async function ReportPage({ params }: PageProps<"/report/[code]/[pairId]">) {
  const { code, pairId } = await params;
  return <ReportScreen code={code} pairId={pairId} />;
}
