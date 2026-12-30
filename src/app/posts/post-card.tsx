import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Post, User } from "@/generated/prisma/client";
import { AuthorAvatar } from "./author-avatar";

export type PostWithAuthor = Post & { user: User };

type PostCardProps = {
  post: PostWithAuthor;
  offline: boolean;
  onDelete: (trigger: HTMLButtonElement) => void;
};

const surface = "h-full gap-0 rounded-2xl border-border bg-card p-0 shadow-[0_2px_4px_#132b4206,0_1px_2px_#132b4205]";

export function PostCard({ post, offline, onDelete }: PostCardProps) {
  const { user, title, body } = post;

  return (
    <Card className={`${surface} transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-[0_5px_18px_#132b420d] focus-within:border-teal-600`}>
      <article className="flex h-full flex-col px-5 wrap-anywhere sm:px-6">
        <div className="grow py-5 sm:py-6">
          <h2 className="text-[1.125rem] leading-[1.35] font-semibold tracking-[-0.025em] text-pretty first-letter:uppercase">
            {title}
          </h2>
          <p className="mt-2.5 text-[0.9375rem] leading-[1.6] text-muted-foreground first-letter:uppercase">
            {body}
          </p>
        </div>
        <footer className="flex items-center gap-2.5 border-t border-slate-100 py-3">
          <AuthorAvatar user={user} />
          <div className="min-w-0">
            <p className="text-sm leading-5 font-semibold tracking-tight">{user.name}</p>
            <p className="text-[0.8125rem] leading-5 text-muted-foreground">@{user.username}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="-mr-1 ml-auto size-11 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-destructive focus-visible:bg-rose-50 focus-visible:text-destructive focus-visible:ring-rose-500 active:scale-95"
            aria-label={`Delete post: ${title}`}
            aria-haspopup="dialog"
            disabled={offline}
            title={offline ? "Reconnect to delete posts" : "Delete post"}
            onClick={(event) => onDelete(event.currentTarget)}
          >
            <Trash2 className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </Button>
        </footer>
      </article>
    </Card>
  );
}

export function PostCardSkeleton() {
  return (
    <Card aria-hidden="true" className={surface}>
      <div className="px-5 sm:px-6">
        <div className="space-y-2.5 py-6">
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-5 h-3 w-full" />
          <Skeleton className="h-3 w-11/12" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="flex items-center gap-3 border-t border-slate-100 py-4">
          <Skeleton className="size-9 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-2.5 w-16" />
          </div>
          <Skeleton className="ml-auto size-5" />
        </div>
      </div>
    </Card>
  );
}
