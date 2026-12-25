import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// 공유 미리보기 이미지 같은 주소를 완전한 주소(https://...)로 만들 때 쓰는 기본 주소.
// Vercel에 배포하면 Vercel이 넣어 주는 사이트 주소를, 내 컴퓨터에서는 localhost를 써요.
const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

// 구글 애널리틱스 측정 ID(G-...). 값이 없으면(내 컴퓨터 등) GA는 켜지지 않아요.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "운동복습핏",
  description: "PT에서 배운 운동을 부위별 카드로 다시 꺼내 쓰기",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // 어두운 화면 하나만 써요 (docs/design.md)
    <html lang="ko" className="dark h-full antialiased">
      <head>
        {/* 글꼴 SUIT Variable (docs/design.md 2-2) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster theme="dark" position="top-center" />
        {/* 방문 수와 유입 경로(UTM)를 세요 */}
        <Analytics />
      </body>
      {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
    </html>
  );
}
