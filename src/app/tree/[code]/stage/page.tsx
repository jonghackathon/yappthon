import { Stage } from "@/components/tree/Stage";

/** 발표 화면. 프로젝터에 띄운다. /tree/demo/stage 는 DB 없이 사람이 계속 들어오는 리허설이다. */
export default async function StagePage({ params }: PageProps<"/tree/[code]/stage">) {
  const { code } = await params;
  return <Stage code={code} />;
}
