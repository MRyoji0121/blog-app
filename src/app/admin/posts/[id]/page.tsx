"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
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
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">投稿記事の編集・削除</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block font-bold">タイトル</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-md border border-gray-400 px-2 py-1"
          />
        </div>
        <div className="space-y-1">
          <label className="block font-bold">本文</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            className="h-32 w-full rounded-md border border-gray-400 px-2 py-1"
          />
        </div>
        <div className="space-y-1">
          <label className="block font-bold">カバーイメージ (URL)</label>
          <input
            type="url"
            value={coverImageURL}
            onChange={(e) => setCoverImageURL(e.target.value)}
            required
            className="w-full rounded-md border border-gray-400 px-2 py-1"
          />
        </div>
        <div className="space-y-1">
          <div className="font-bold">タグ</div>
          <div className="flex flex-wrap gap-3">
            {allCategories.map((cat) => (
              <label key={cat.id} className="flex items-center space-x-1">
                <input
                  type="checkbox"
                  checked={selectedCategoryIds.includes(cat.id)}
                  onChange={() => toggleCategory(cat.id)}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex justify-end space-x-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-indigo-500 px-5 py-1.5 font-bold text-white"
          >
            更新
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDelete}
            className="rounded-md bg-red-500 px-5 py-1.5 font-bold text-white"
          >
            削除
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;