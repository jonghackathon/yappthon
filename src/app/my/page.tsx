import type { Metadata } from "next";
import { MyTreesScreen } from "@/components/my/MyTreesScreen";

export const metadata: Metadata = { title: "내 트리 · 산타의 중매" };

export default function MyPage() {
  return <MyTreesScreen />;
}
