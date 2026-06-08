import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppProvider } from "@/lib/context/AppContext";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Tea & Coffee Blind Tasting Helper",
  description: "블라인드 키트의 코드 발급, 평가 권한 관리, 정답 공개, 감상 수집, 평가 이력 관리 도구",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <AppProvider>
          <div className="min-h-dvh bg-white">{children}</div>
          <BottomNav />
        </AppProvider>
      </body>
    </html>
  );
}
