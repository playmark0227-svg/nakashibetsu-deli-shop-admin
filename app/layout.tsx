import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { Toaster } from 'react-hot-toast';
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "店舗管理画面 | 中標津デリヘル情報",
  description: "中標津デリヘル情報サイト店舗管理画面",
  robots: "noindex, nofollow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${notoSansJP.variable} antialiased`}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
