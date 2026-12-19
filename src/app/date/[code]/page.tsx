import { DateScreen } from "@/components/date/DateScreen";

/** 9. AI 분신 데이트 */
export default async function DatePage({ params }: PageProps<"/date/[code]">) {
  const { code } = await params;
  return <DateScreen code={code} />;
}
