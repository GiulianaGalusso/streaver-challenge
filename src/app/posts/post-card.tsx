import type { Post, User } from "@/generated/prisma/client";

export type PostWithAuthor = Post & { user: User };

const colors = [
  "bg-[#dbe9df] text-[#265845]",
  "bg-[#ffe1c6] text-[#803915]",
  "bg-[#dee5fa] text-[#344c80]",
  "bg-[#f3dfeb] text-[#77385c]",
];

export function PostCard({ post }: { post: PostWithAuthor }) {
  const { user, title, body } = post;
  const names = user.name.split(" ");
  const initials = names[0][0] + (names.at(-1)?.[0] ?? "");

  return (
    <article className="flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm [overflow-wrap:anywhere]">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${colors[(user.id - 1) % colors.length]}`}>
          {initials}
        </span>
        <div>
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-stone-600">@{user.username}</p>
        </div>
        <span className="ml-auto self-start font-mono text-xs text-stone-500">
          #{String(post.id).padStart(3, "0")}
        </span>
      </div>
      <h2 className="mt-5 font-serif text-2xl leading-tight font-semibold first-letter:uppercase">
        {title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-stone-600 first-letter:uppercase">
        {body}
      </p>
    </article>
  );
}
