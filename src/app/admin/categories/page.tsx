"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Category = { id: string; name: string };
type PostItem = {
  id: string;
  categories: { category: { id: string } }[];
};

const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [catsRes, postsRes] = await Promise.all([
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/posts", { cache: "no-store" }),
      ]);
      if (!catsRes.ok || !postsRes.ok) {
        throw new Error("データの取得に失敗しました");
      }
      setCategories((await catsRes.json()) as Category[]);
      setPosts((await postsRes.json()) as PostItem[]);
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : "エラーが発生しました");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // カテゴリIDごとの記事件数を集計
  const postCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const post of posts) {
      for (const { category } of post.categories) {
        counts[category.id] = (counts[category.id] ?? 0) + 1;
      }
    }
    return counts;
  }, [posts]);

  const handleDelete = async (category: Category, count: number) => {
    const message =
      count > 0
        ? `「${category.name}」は ${count} 件の記事で使用されています。\n本当に削除しますか？`
        : `「${category.name}」を削除しますか？`;

    if (!window.confirm(message)) return;
    await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
    fetchData();
  };

  if (fetchError) {
    return (
      <div className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">
        {fetchError}
      </div>
    );
  }

  if (!categories) {
    return (
      <div className="py-12 text-sm text-neutral-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        読み込み中...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl py-8">
      {/* ヘッダー */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#3b2f26] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">
            Admin / Categories
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
            カテゴリの管理
          </h1>
        </div>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center justify-center bg-[#3b2f26] px-5 py-2.5 text-sm font-medium text-[#f5f2ed] transition-colors hover:bg-[#2b211a]"
        >
          新規作成 +
        </Link>
      </div>

      {/* リスト */}
      {categories.length === 0 ? (
        <div className="border border-dashed border-neutral-300 py-12 text-center text-sm text-neutral-500">
          カテゴリがまだ登録されていません。
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
          {categories.map((cat) => {
            const count = postCountByCategory[cat.id] ?? 0;
            return (
              <div
                key={cat.id}
                className="flex flex-col justify-between gap-3 py-4 transition-colors hover:bg-neutral-50 sm:flex-row sm:items-center sm:px-2"
              >
                <div className="flex items-center gap-3">
                  <Link
                    href={`/admin/categories/${cat.id}`}
                    className="text-base font-medium text-neutral-900 underline-offset-4 hover:underline"
                  >
                    {cat.name}
                  </Link>
                  <span className="border border-neutral-200 bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-600">
                    {String(count).padStart(2, "0")} posts
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/categories/${cat.id}`}
                    className="border border-neutral-300 bg-white px-4 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:border-[#3b2f26] hover:bg-[#3b2f26] hover:text-white"
                  >
                    編集
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat, count)}
                    className="border border-neutral-300 bg-white px-4 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
                  >
                    削除
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default Page;