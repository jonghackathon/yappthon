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
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;700&display=swap"
        />
      </head>
      <body className="flex min-h-full flex-col items-center">
        {/* 데스크톱에서도 가운데 430px 모바일 화면만 보인다. 양옆은 body 배경색. */}
        <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-white min-[431px]:shadow-[0_0_24px_rgba(58,20,32,0.12)]">
          <Snow />
          {children}
        </div>
      </body>
    </html>
  );
}
