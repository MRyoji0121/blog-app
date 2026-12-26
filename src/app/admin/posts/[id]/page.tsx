"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Category = { id: string; name: string };
type PostDetail = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  categories: { category: Category }[];
};

const Page: React.FC = () => {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState("");
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, catRes] = await Promise.all([
          fetch(`/api/posts/${id}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        if (!postRes.ok || !catRes.ok) throw new Error("取得に失敗しました");
        const post = (await postRes.json()) as PostDetail;
        const cats = (await catRes.json()) as Category[];
        setTitle(post.title);
        setContent(post.content);
        setCoverImageURL(post.coverImageURL);
        setSelectedCategoryIds(post.categories.map((c) => c.category.id));
        setAllCategories(cats);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const toggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((x) => x !== catId) : [...prev, catId],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          coverImageURL,
          categoryIds: selectedCategoryIds,
        }),
      });
      if (!res.ok) throw new Error("更新に失敗しました");
      router.push("/admin/posts");
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "エラー");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`「${title}」を削除しますか？`)) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("削除に失敗しました");
      router.push("/admin/posts");
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "エラー");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 text-sm text-neutral-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        読み込み中...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl py-8">
      {/* ヘッダー */}
      <div className="mb-8 border-b border-neutral-900 pb-4">
        <Link
          href="/admin/posts"
          className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
        >
          ← 記事一覧に戻る
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
          投稿記事の編集・削除
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* タイトル */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
            タイトル
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-900"
          />
        </div>

        {/* 本文 */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
            本文
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            className="h-44 w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-neutral-900 outline-none transition-colors focus:border-neutral-900"
          />
        </div>

        {/* カバー画像URL + プレビュー */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
            カバーイメージ URL
          </label>
          <input
            type="url"
            value={coverImageURL}
            onChange={(e) => setCoverImageURL(e.target.value)}
            required
            className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-900"
          />
          {coverImageURL && (
            <div className="mt-3 border border-neutral-200 bg-neutral-50 p-2">
              <p className="mb-1.5 text-[11px] font-medium text-neutral-500">
                プレビュー
              </p>
              <img
                src={coverImageURL}
                alt="プレビュー"
                className="h-48 w-full object-cover"
              />
            </div>
          )}
        </div>

        {/* タグ */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-neutral-700">
            カテゴリ
          </div>
          <div className="flex flex-wrap gap-2">
            {allCategories.map((cat) => {
              const checked = selectedCategoryIds.includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={`flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors ${
                    checked
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.id)}
                    className="sr-only"
                  />
                  <span>{cat.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* ボタン */}
        <div className="flex flex-col-reverse justify-between gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDelete}
            className="border border-neutral-300 bg-white px-6 py-2.5 text-sm font-medium text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50"
          >
            この記事を削除
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-neutral-900 px-8 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-50"
          >
            変更を保存する
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;