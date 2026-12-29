import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Post, User } from "@/generated/prisma/client";
import { AuthorAvatar } from "./author-avatar";

export type PostWithAuthor = Post & { user: User };

type PostCardProps = {
  post: PostWithAuthor;
  onDelete: (trigger: HTMLButtonElement) => void;
};

export function PostCard({ post, onDelete }: PostCardProps) {
  const { user, title, body } = post;
  return (
    <Card className="h-full gap-0 rounded-2xl p-5 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/50 sm:p-6">
      <article className="wrap-anywhere">
        <header className="mb-5 flex items-center gap-3">
          <AuthorAvatar user={user} />
          <div>
            <p className="text-sm leading-5 font-semibold">{user.name}</p>
            <p className="text-[13px] leading-5 text-muted-foreground">@{user.username}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 ml-auto size-11 rounded-xl text-slate-500 hover:bg-red-50 hover:text-destructive"
            aria-label={`Delete post: ${title}`}
            aria-haspopup="dialog"
            onClick={(event) => onDelete(event.currentTarget)}
          >
            <Trash2 className="size-[18px]" aria-hidden="true" />
          </Button>
        </header>
        <h2 className="text-[1.125rem] leading-[1.4] font-semibold tracking-[-0.02em] text-pretty first-letter:uppercase">
          {title}
        </h2>
        <p className="mt-2.5 text-[0.9375rem] leading-6 text-muted-foreground first-letter:uppercase">
          {body}
        </p>
      </article>
    </Card>
  );
}

export function PostCardSkeleton() {
  return (
    <Card aria-hidden="true" className="gap-5 rounded-2xl p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </Card>
  );
}
