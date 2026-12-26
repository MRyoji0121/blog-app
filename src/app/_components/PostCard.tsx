import Link from "next/link";
import type { Post } from "@/_types/post";

type Props = {
  post: Post;
};

export const PostCard = ({ post }: Props) => {
  return (
    <Link
      href={`/posts/${post.id}`}
      className="block rounded-md border border-slate-300 bg-white p-4 shadow-sm transition hover:bg-slate-50"
    >
      <div className="text-xs text-slate-500">{post.createdAt}</div>
      <h2 className="mt-1 text-lg font-bold text-slate-800">{post.title}</h2>
      <p className="mt-2 line-clamp-2 text-sm text-slate-600">{post.content}</p>
    </Link>
  );
};