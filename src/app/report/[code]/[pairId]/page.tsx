import { ReportScreen } from "@/components/report/ReportScreen";

/** 궁합 결과지. 넘겨 보는 짧은 이야기로 보여준다. */
export default async function ReportPage({ params }: PageProps<"/report/[code]/[pairId]">) {
  const { code, pairId } = await params;
  return <ReportScreen code={code} pairId={pairId} />;
}
