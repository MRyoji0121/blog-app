"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type PostItem = {
  id: string;
  title: string;
  createdAt: string;
  categories: { category: { id: string; name: string } }[];
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostItem[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/posts", { cache: "no-store" });
      if (!res.ok) throw new Error("記事の取得に失敗しました");
      setPosts((await res.json()) as PostItem[]);
    } catch (e) {
      setFetchError(e instanceof Error ? e.message : "エラーが発生しました");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDelete = async (post: PostItem) => {
    if (!window.confirm(`「${post.title}」を削除しますか？`)) return;
    await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
    fetchPosts();
  };

  if (fetchError) return <div>{fetchError}</div>;
  if (!posts) {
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
        <h1 className="text-2xl font-bold">投稿記事の管理</h1>
        <Link
          href="/admin/posts/new"
          className="rounded-md bg-indigo-500 px-3 py-1 font-bold text-white"
        >
          新規作成
        </Link>
      </div>
      <div className="space-y-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="rounded-md border border-slate-400 p-3 space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">
                {dayjs(post.createdAt).format("YYYY-MM-DD")}
              </div>
              <div className="flex flex-wrap gap-1">
                {post.categories.map(({ category }) => (
                  <span
                    key={category.id}
                    className="rounded-md border border-slate-400 px-2 py-0.5 text-xs font-bold text-slate-600"
                  >
                    {category.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Link
                href={`/admin/posts/${post.id}`}
                className="text-lg font-bold text-blue-600 underline"
              >
                {post.title}
              </Link>
              <div className="space-x-2">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="rounded-md bg-slate-500 px-3 py-1 text-sm font-bold text-white"
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="rounded-md bg-red-500 px-3 py-1 text-sm font-bold text-white"
                >
                  削除
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};

export default Page;