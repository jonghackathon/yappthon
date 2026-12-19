import { ShareCard } from "@/components/share/ShareCard";

/** 6. 스토리에 올리기 */
export default async function SharePage({ params }: PageProps<"/share/[code]">) {
  const { code } = await params;
  return <ShareCard code={code} />;
}
