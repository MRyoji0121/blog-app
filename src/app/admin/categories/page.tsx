"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Category = { id: string; name: string };

const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) throw new Error("カテゴリの取得に失敗しました");
      setCategories((await res.json()) as Category[]);
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : "エラーが発生しました");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`「${category.name}」を削除しますか？`)) return;
    await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
    fetchCategories();
  };

  if (fetchError) return <div>{fetchError}</div>;
  if (!categories) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">カテゴリの管理</h1>
        <Link
          href="/admin/categories/new"
          className="rounded-md bg-indigo-500 px-3 py-1 font-bold text-white"
        >
          新規作成
        </Link>
      </div>
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded-md border border-slate-400 p-3"
          >
            <Link
              href={`/admin/categories/${cat.id}`}
              className="font-bold text-blue-600 underline"
            >
              {cat.name}
            </Link>
            <div className="space-x-2">
              <Link
                href={`/admin/categories/${cat.id}`}
                className="rounded-md bg-slate-500 px-3 py-1 text-sm font-bold text-white"
              >
                編集
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="rounded-md bg-red-500 px-3 py-1 text-sm font-bold text-white"
              >
                削除
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};

export default Page;