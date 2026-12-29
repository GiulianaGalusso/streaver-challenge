"use client";

import { useEffect, useState } from "react";
import type { User } from "@/generated/prisma/client";
import { PostCard, type PostWithAuthor } from "./post-card";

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
    setFailed(false);
    setAttempt((previous) => previous + 1);
  }

  return { data, failed, retry };
}

function LoadError({ resource, retry }: { resource: string; retry: () => void }) {
  return (
    <p role="alert" className="text-sm text-red-800">
      Could not load {resource}.{" "}
      <button className="cursor-pointer font-semibold underline underline-offset-4" onClick={retry}>
        Try again
      </button>
    </p>
  );
}

function PostList({ userId }: { userId: string }) {
  const url = userId ? `/api/posts?userId=${userId}` : "/api/posts";
  const { data: posts, failed, retry } = useList<PostWithAuthor>(url);

  if (failed) return <LoadError resource="posts" retry={retry} />;
  if (!posts) return <p role="status">Loading posts…</p>;

  return (
    <>
      <p role="status" className="text-sm font-medium text-stone-600">
        {posts.length} {posts.length === 1 ? "post" : "posts"}
      </p>
      {posts.length === 0 ? (
        <p className="py-16 text-center">No posts found.</p>
      ) : (
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}><PostCard post={post} /></li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function PostsPage() {
  const [userId, setUserId] = useState("");
  const authors = useList<User>("/api/users");

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-5 border-b border-stone-300 pb-6">
        <h1 className="font-serif text-5xl tracking-tight sm:text-6xl">Posts</h1>
        {authors.failed ? (
          <LoadError resource="authors" retry={authors.retry} />
        ) : (
          <label className="flex max-w-full items-center gap-3 text-sm font-medium">
            Author
            <select
              className="min-w-0 cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-3 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
              disabled={!authors.data}
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
            >
              <option value="">{authors.data ? "All authors" : "Loading authors…"}</option>
              {authors.data?.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <PostList key={userId} userId={userId} />
    </main>
  );
}
