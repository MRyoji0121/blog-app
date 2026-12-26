"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Category = { id: string; name: string };
type PostItem = {
  id: string;
  title: string;
  createdAt: string;
  categories: { category: Category }[];
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostItem[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // 検索・絞り込み用のState（カテゴリは複数選択の配列）
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  const fetchData = async () => {
    try {
      const [postsRes, catsRes] = await Promise.all([
        fetch("/api/posts", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);
      if (!postsRes.ok || !catsRes.ok) {
        throw new Error("データの取得に失敗しました");
      }
      setPosts((await postsRes.json()) as PostItem[]);
      setCategories((await catsRes.json()) as Category[]);
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : "エラーが発生しました");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (post: PostItem) => {
    if (!window.confirm(`「${post.title}」を削除しますか？`)) return;
    await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
    fetchData();
  };

  // カテゴリの選択／解除を切り替える
  const toggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId],
    );
  };

  // 検索ワードと選択中カテゴリ（OR条件）で絞り込み
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTitle = post.title.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategoryIds.length === 0 ||
        post.categories.some((c) =>
          selectedCategoryIds.includes(c.category.id),
        );
      return matchesTitle && matchesCategory;
    });
  }, [posts, searchQuery, selectedCategoryIds]);

  if (fetchError) {
    return (
      <div className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">
        {fetchError}
      </div>
    );
  }

  if (!posts) {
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
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#3b2f26] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">
            Admin / Posts
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">
            投稿記事の管理
          </h1>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center justify-center bg-[#3b2f26] px-5 py-2.5 text-sm font-medium text-[#f5f2ed] transition-colors hover:bg-[#2b211a]"
        >
          新規作成 +
        </Link>
      </div>

      {/* 検索バー ＆ カテゴリ絞り込み（複数選択） */}
      <div className="mb-6 space-y-4 border border-neutral-200 bg-neutral-50/70 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="記事タイトルで検索..."
            className="w-full border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-[#3b2f26] sm:max-w-sm"
          />
          <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-neutral-500">
            {selectedCategoryIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCategoryIds([])}
                className="font-sans text-xs underline underline-offset-2 hover:text-[#3b2f26]"
              >
                選択解除
              </button>
            )}
            <span>
              {filteredPosts.length} / {posts.length} 件表示
            </span>
          </div>
        </div>

        {/* カテゴリフィルタボタン（複数選択可） */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategoryIds([])}
            className={`border px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategoryIds.length === 0
                ? "border-[#3b2f26] bg-[#3b2f26] text-[#f5f2ed]"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-[#3b2f26]"
            }`}
          >
            すべて
          </button>
          {categories.map((cat) => {
            const active = selectedCategoryIds.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#3b2f26] bg-[#3b2f26] text-[#f5f2ed]"
                    : "border-neutral-300 bg-white text-neutral-700 hover:border-[#3b2f26]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 記事リスト */}
      {filteredPosts.length === 0 ? (
        <div className="border border-dashed border-neutral-300 py-12 text-center text-sm text-neutral-500">
          条件に一致する記事が見つかりませんでした。
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col justify-between gap-4 py-5 transition-colors hover:bg-neutral-50 sm:flex-row sm:items-center sm:px-2"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <time className="font-mono text-xs text-neutral-500">
                    {dayjs(post.createdAt).format("YYYY.MM.DD")}
                  </time>
                  <div className="flex flex-wrap gap-1.5">
                    {post.categories.map(({ category }) => (
                      <span
                        key={category.id}
                        className="border border-neutral-300 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
                      >
                        {category.name}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="block text-lg font-bold tracking-tight text-neutral-900 underline-offset-4 hover:underline"
                >
                  {post.title}
                </Link>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="border border-neutral-300 bg-white px-4 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:border-[#3b2f26] hover:bg-[#3b2f26] hover:text-white"
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="border border-neutral-300 bg-white px-4 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
                >
                  削除
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;