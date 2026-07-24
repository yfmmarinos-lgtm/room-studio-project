import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Room Studio | 自分専用3Dルームシミュレーター",
  description: "間取りを作成し、家具を配置し、3Dで確認できる自分専用のルームシミュレーター",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
