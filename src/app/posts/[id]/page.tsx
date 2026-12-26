"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import DOMPurify from "isomorphic-dompurify";
import dayjs from "dayjs";

type Category = {
  id: string;
  name: string;
};

type PostDetail = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  categories: {
    category: Category;
  }[];
};

const Page: React.FC = () => {
  const [post, setPost] = useState<PostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const { id } = useParams() as { id: string };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`/api/posts/${id}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error("指定idの投稿の取得に失敗しました。");
        }
        const data = (await res.json()) as PostDetail;
        setPost(data);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (fetchError || !post) {
    return <div>{fetchError ?? "指定idの投稿の取得に失敗しました。"}</div>;
  }

  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br", "p"],
  });

  return (
    <main className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-600">
          {dayjs(post.createdAt).format("YYYY-MM-DD")}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {post.categories.map(({ category }) => (
            <span
              key={category.id}
              className="rounded-md border border-slate-400 px-2 py-0.5 text-xs font-bold text-slate-500"
            >
              {category.name}
            </span>
          ))}
        </div>
      </div>

      <h1 className="text-2xl font-bold">{post.title}</h1>

      <div className="relative h-64 w-full overflow-hidden rounded-xl">
        <Image
          src={post.coverImageURL}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
      </div>

      <div dangerouslySetInnerHTML={{ __html: safeHTML }} />
    </main>
  );
};

export default Page;