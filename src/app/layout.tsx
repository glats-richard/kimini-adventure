import type { Metadata } from "next";
import { Zen_Maru_Gothic, Noto_Serif_JP } from "next/font/google";
import "./globals.css";

const zenMaru = Zen_Maru_Gothic({
  variable: "--font-zen-maru",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const notoSerif = Noto_Serif_JP({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  title: "Kimini Adventure — 英語学習の冒険",
  description: "Kimini英会話の学習を冒険に変えるゲーミフィケーションアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={`${zenMaru.variable} ${notoSerif.variable} h-full antialiased`}>
      <head>
        <link rel="preload" href="/kimini-adventure/assets/figma/bkg_1.png" as="image" />
        <link rel="preload" href="/kimini-adventure/assets/figma/bkg_2.png" as="image" />
      </head>
      <body className="min-h-full" style={{ fontFamily: "var(--font-zen-maru), 'Hiragino Maru Gothic ProN', 'Hiragino Sans', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}

