import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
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
      </body>
    </html>
  );
}
