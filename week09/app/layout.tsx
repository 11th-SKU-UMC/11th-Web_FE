import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "../src/components/header";
import Providers from "../src/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "UMCine",
  description: "영화를 찾고 즐겨찾기와 평점을 관리해 보세요.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col bg-surface font-sans text-ink">
            <Suspense fallback={<header className="h-[91px] bg-white" />}>
              <Header />
            </Suspense>
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
