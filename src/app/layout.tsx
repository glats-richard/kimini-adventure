import type { Metadata } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";

const zenMaru = Zen_Maru_Gothic({
  variable: "--font-zen-maru",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "Kimini Adventure — 英語学習の冒険マップ",
  description: "Kimini英会話の学習を冒険に変えるゲーミフィケーションアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={`${zenMaru.variable} h-full antialiased`}>
      <body className="min-h-full" style={{ fontFamily: "var(--font-zen-maru), 'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
