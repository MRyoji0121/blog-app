"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Category = { id: string; name: string };

const Page: React.FC = () => {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await fetch("/api/categories", { cache: "no-store" });
        if (!res.ok) throw new Error("カテゴリの取得に失敗しました。");
        const categories = (await res.json()) as Category[];
        const target = categories.find((c) => c.id === id);
        if (!target) throw new Error("指定されたカテゴリが見つかりませんでした。");
        setName(target.name);
      } catch (e) {
        setErrorMessage(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました。",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategory();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMessage("カテゴリ名を入力してください。");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "カテゴリの更新に失敗しました。");
      }
      router.push("/admin/categories");
    } catch (e) {
      setErrorMessage(
        e instanceof Error ? e.message : "予期せぬエラーが発生しました。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`「${name}」を削除しますか？`)) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("カテゴリの削除に失敗しました。");
      router.push("/admin/categories");
    } catch (e) {
      setErrorMessage(
        e instanceof Error ? e.message : "予期せぬエラーが発生しました。",
      );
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
    <main className="mx-auto max-w-2xl py-8">
      {/* ヘッダー */}
      <div className="mb-8 border-b border-[#3b2f26] pb-4">
        <Link
          href="/admin/categories"
          className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
        >
          ← カテゴリ一覧に戻る
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
          カテゴリの編集・削除
        </h1>
      </div>

      {errorMessage && (
        <div className="mb-6 border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
            カテゴリ名
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-[#3b2f26]"
          />
        </div>

        <div className="flex flex-col-reverse justify-between gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDelete}
            className="border border-neutral-300 bg-white px-6 py-2.5 text-sm font-medium text-red-600 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white disabled:opacity-50"
          >
            このカテゴリを削除
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#3b2f26] px-8 py-2.5 text-sm font-medium text-[#f5f2ed] transition-colors hover:bg-[#2b211a] disabled:opacity-50"
          >
            {isSubmitting ? "保存中..." : "変更を保存する"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;