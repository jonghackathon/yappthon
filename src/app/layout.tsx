import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://yappthon.vercel.app";
const TITLE = "안산잘부 — 산타의 중매";
const DESCRIPTION =
  "내 트리에 걸린 친구 중 나와 사주 궁합 1위는 누구? 생일 공개 없이 1분 만에 확인하는 크리스마스 산타의 중매";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | 안산잘부",
  },
  description: DESCRIPTION,
  keywords: [
    "안산잘부",
    "산타의 중매",
    "크리스마스 트리",
    "사주 궁합",
    "만세력 궁합",
    "크리스마스 이벤트",
    "인스타 스토리",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: "안산잘부",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1536,
        height: 1024,
        alt: "안산잘부 — 산타의 중매 캐릭터",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fdf6ec",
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
        <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-cream min-[431px]:shadow-[0_0_24px_rgba(58,20,32,0.12)]">
          {children}
        </div>
      </body>
    </html>
  );
}
