"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { User } from "@/generated/prisma/client";
import { CircleAlert, CircleCheck, Layers3, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DeletePostDialog } from "./delete-post-dialog";
import { AuthorFilter } from "./author-filter";
import { PostCard, PostCardSkeleton, type PostWithAuthor } from "./post-card";

function useList<T>(url: string) {
  const [data, setData] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error("Request failed");
        const rows: T[] = await response.json();
        if (!signal.aborted) setData(rows);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }

    void load();
    return () => controller.abort();
  }, [url, attempt]);

  function retry() {
    setData(null);
    setFailed(false);
    setAttempt((previous) => previous + 1);
  }

  return { data, setData, failed, retry };
}

const grid = "grid gap-4 min-[720px]:grid-cols-2 min-[1120px]:grid-cols-3 lg:gap-5";

type ListProps = {
  userId: string;
  reset: () => void;
  heading: RefObject<HTMLHeadingElement | null>;
};

function PostList({ userId, reset, heading }: ListProps) {
  const url = userId ? `/api/posts?userId=${userId}` : "/api/posts";
  const { data: posts, setData, failed, retry } = useList<PostWithAuthor>(url);
  const [selected, setSelected] = useState<PostWithAuthor | null>(null);
  const [deletedId, setDeletedId] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (deletedId === null) return;
    const timer = setTimeout(() => setDeletedId(null), 4000);
    return () => clearTimeout(timer);
  }, [deletedId]);

  function restoreFocus() {
    if (trigger.current?.isConnected) trigger.current.focus();
    else heading.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div role="status" aria-atomic="true" className="col-start-2 row-start-1 ml-3 self-end pb-1 sm:pb-2">
        {posts ? (
          <span className="inline-flex min-w-9 justify-center rounded-full bg-teal-300/10 px-3 py-1 text-sm font-semibold text-teal-200 ring-1 ring-teal-200/25 ring-inset tabular-nums">
            {posts.length}
            <span className="sr-only"> {posts.length === 1 ? "post" : "posts"}</span>
          </span>
        ) : !failed && (
          <>
            <Skeleton className="h-6 w-11 rounded-full" />
            <span className="sr-only">Loading posts…</span>
          </>
        )}
      </div>
      <div className="col-span-full row-start-3 min-w-0 pt-6 sm:row-start-2 sm:pt-9">
        {failed ? (
          <div role="alert" className="flex flex-col items-center feedback rounded-2xl border bg-card px-5 py-16 text-center shadow-sm">
            <CircleAlert className="mb-4 size-14 rounded-2xl bg-rose-50 p-3 text-destructive" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Unable to load posts</h2>
            <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
            <Button className="mt-6 h-11 rounded-lg" onClick={retry}>
              <RefreshCw aria-hidden="true" /> Try again
            </Button>
          </div>
        ) : !posts ? (
          <div className={grid}>
            {Array.from({ length: 6 }, (_, index) => <PostCardSkeleton key={index} />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center feedback rounded-2xl border bg-card px-5 py-16 text-center shadow-sm">
            <Inbox className="mb-4 size-14 rounded-2xl bg-accent p-3 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-semibold">No posts found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {userId ? "There are no posts by this author." : "There are no posts yet."}
            </p>
            {userId && <Button className="mt-6 h-11 rounded-lg" onClick={reset}>Show all posts</Button>}
          </div>
        ) : (
          <ul className={grid}>
            {posts.map((post) => (
              <li key={post.id}>
                <PostCard
                  post={post}
                  onDelete={(button) => {
                    trigger.current = button;
                    setDeletedId(null);
                    setSelected(post);
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-40 flex justify-center">
        {deletedId !== null && (
          <p className="feedback flex items-center gap-3 rounded-xl border border-teal-800 bg-teal-950 px-5 py-3.5 text-sm font-semibold text-white shadow-lg">
            <CircleCheck className="size-5 text-teal-300" aria-hidden="true" />
            Post deleted.
          </p>
        )}
      </div>
      {selected && (
        <DeletePostDialog
          post={selected}
          restoreFocus={restoreFocus}
          onCancel={() => setSelected(null)}
          onRefresh={() => {
            setSelected(null);
            retry();
          }}
          onDeleted={() => {
            setData((rows) => rows?.filter((row) => row.id !== selected.id) ?? null);
            setDeletedId(selected.id);
            setSelected(null);
          }}
        />
      )}
    </>
  );
}

export default function PostsPage() {
  const [userId, setUserId] = useState("");
  const authors = useList<User>("/api/users");
  const heading = useRef<HTMLHeadingElement>(null);

  return (
    <main className="relative isolate min-h-screen">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden bg-[#10273b] sm:h-56">
        <svg className="absolute right-0 h-full w-full text-teal-300/15 sm:w-3/4" viewBox="0 0 1000 240" fill="none" preserveAspectRatio="none">
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} stroke="currentColor" d={`M0 ${300 + i * 5} C350 ${320 - i * 8} 380 ${-160 + i * 12} 720 ${36 + i * 7} S1050 ${45 + i * 6} 1150 -60`} />
          ))}
        </svg>
      </div>
      <div className="mx-auto grid max-w-[1440px] grid-cols-[auto_1fr] px-4 pt-8 pb-16 sm:grid-cols-[auto_1fr_auto] sm:px-8 sm:pt-12 lg:px-12">
        <header className="relative col-start-1 row-start-1 pt-7 text-white">
          <p className="absolute top-0 left-0 flex w-max items-center gap-2 text-xs font-semibold tracking-[0.14em] text-teal-200 uppercase">
            <Layers3 className="size-4" aria-hidden="true" /> Content library
          </p>
          <h1 ref={heading} tabIndex={-1} className="w-fit text-4xl leading-none font-semibold tracking-[-0.045em] outline-offset-4 sm:text-5xl">
            Posts
          </h1>
        </header>
        <div className="col-span-full row-start-2 min-w-0 self-end pt-5 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:pt-0">
          {authors.failed ? (
            <div role="alert" className="feedback flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 px-3 py-1 text-sm text-destructive">
              <CircleAlert aria-hidden="true" className="size-4" />
              Unable to load authors.
              <Button variant="link" onClick={authors.retry}>Try again</Button>
            </div>
          ) : authors.data ? (
            <AuthorFilter authors={authors.data} value={userId} onChange={setUserId} />
          ) : (
            <Skeleton className="h-12 w-full rounded-xl bg-white/25 sm:w-72" />
          )}
        </div>
        <PostList key={userId} userId={userId} reset={() => setUserId("")} heading={heading} />
      </div>
    </main>
  );
}
