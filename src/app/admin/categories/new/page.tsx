"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const Page: React.FC = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "カテゴリの作成に失敗しました。");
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
          カテゴリの新規作成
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
            placeholder="例：Next.js"
            required
            className="w-full border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-[#3b2f26]"
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-neutral-200 pt-6">
          <Link
            href="/admin/categories"
            className="border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-900"
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#3b2f26] px-8 py-2.5 text-sm font-medium text-[#f5f2ed] transition-colors hover:bg-[#2b211a] disabled:opacity-50"
          >
            {isSubmitting ? "作成中..." : "作成する"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;