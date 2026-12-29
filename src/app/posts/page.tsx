"use client";

import { useEffect, useRef, useState } from "react";
import type { User } from "@/generated/prisma/client";
import { CircleAlert, CircleCheck, Files, Inbox, RefreshCw } from "lucide-react";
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

const grid = "grid gap-5 md:grid-cols-2 min-[1200px]:grid-cols-3";

function PostList({ userId, reset }: { userId: string; reset: () => void }) {
  const url = userId ? `/api/posts?userId=${userId}` : "/api/posts";
  const { data: posts, setData, failed, retry } = useList<PostWithAuthor>(url);
  const [selected, setSelected] = useState<PostWithAuthor | null>(null);
  const [deletedId, setDeletedId] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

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
      <div className="flex items-center gap-3 sm:col-start-1 sm:row-start-1">
        <div className="grid size-11 place-items-center rounded-xl bg-primary text-white shadow-xs">
          <Files aria-hidden="true" className="size-6" strokeWidth={1.8} />
        </div>
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold tracking-tight">Posts</h1>
        <div role="status" aria-atomic="true">
          {posts ? (
            <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-semibold text-indigo-700 ring-1 ring-indigo-100 ring-inset tabular-nums">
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
      </div>
      <div className="col-span-full row-start-3 pt-2 sm:row-start-2 sm:pt-3">
        {failed ? (
          <div role="alert" className="flex flex-col items-center rounded-2xl border bg-card px-5 py-16 text-center">
            <CircleAlert className="mb-4 size-10 text-destructive" aria-hidden="true" />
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
          <div className="flex flex-col items-center rounded-2xl border bg-card px-5 py-16 text-center">
            <Inbox className="mb-4 size-10 text-slate-400" aria-hidden="true" />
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
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center">
        {deletedId !== null && (
          <p className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-lg">
            <CircleCheck className="size-5 text-emerald-300" aria-hidden="true" />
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

  return (
    <main className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-5 px-4 py-7 sm:grid-cols-[1fr_auto] sm:px-8 sm:py-10 lg:px-10 lg:py-12">
      <PostList key={userId} userId={userId} reset={() => setUserId("")} />
      <div className="row-start-2 sm:col-start-2 sm:row-start-1">
        {authors.failed ? (
          <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive">
            <CircleAlert aria-hidden="true" className="size-4" />
            Unable to load authors.
            <Button variant="link" onClick={authors.retry}>Try again</Button>
          </div>
        ) : authors.data ? (
          <AuthorFilter authors={authors.data} value={userId} onChange={setUserId} />
        ) : (
          <Skeleton className="h-11 w-full rounded-xl sm:w-72" />
        )}
      </div>
    </main>
  );
}
