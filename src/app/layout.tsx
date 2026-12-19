import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "얍커톤 프로젝트",
  description: "2026 YAPP x goorm AI 해커톤",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
