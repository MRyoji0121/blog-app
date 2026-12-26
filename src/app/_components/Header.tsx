import Link from "next/link";

export const Header = () => {
  return (
    <header className="bg-slate-800 text-white shadow">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-bold hover:text-slate-300">
          Next Blog App
        </Link>
        <nav>
          <Link href="/" className="text-sm hover:underline">
            記事一覧
          </Link>
        </nav>
      </div>
    </header>
  );
};