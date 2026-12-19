import { RoomScreens } from "@/components/room/RoomScreens";

/** 19. 들어오기 / 20. 3명 미만 / 22. 케미 순위판 */
export default async function RoomPage({ params }: PageProps<"/room/[code]">) {
  const { code } = await params;
  return <RoomScreens code={code} />;
}
