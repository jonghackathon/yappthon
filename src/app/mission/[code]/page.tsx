import { MissionScreen } from "@/components/date/MissionScreen";

/** 23. 1위에게 온 산타의 미션 */
export default async function MissionPage({ params }: PageProps<"/mission/[code]">) {
  const { code } = await params;
  return <MissionScreen code={code} />;
}
