import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/app/_components/Header";

export const metadata: Metadata = {
  title: "Next Blog App",
  description: "Next.jsで作成したブログアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-slate-100 text-slate-900">
        <Header />
        <main className="mx-auto max-w-2xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}