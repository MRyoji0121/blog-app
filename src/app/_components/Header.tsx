"use client";
import Link from "next/link";

export const Header: React.FC = () => {
  return (
    <header className="border-b border-[#4a392e] bg-[#6b5344] text-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight hover:opacity-80"
        >
          ブログアプリ
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href="/" className="underline-offset-4 hover:underline">
            記事一覧
          </Link>
          <Link
            href="/admin/posts"
            className="underline-offset-4 hover:underline"
          >
            記事管理
          </Link>
          <Link
            href="/admin/categories"
            className="underline-offset-4 hover:underline"
          >
            カテゴリ管理
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;