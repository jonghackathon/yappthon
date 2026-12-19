import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Snow } from "@/components/ui/Snow";

export const metadata: Metadata = {
  title: "산타의 중매",
  description: "내 스토리에 온 사람 중에 인연이 있을지도 몰라요",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Snow />
        {children}
      </body>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;700&display=swap"
        />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
