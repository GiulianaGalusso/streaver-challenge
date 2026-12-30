import { onlineManager, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@/generated/prisma/client";
import { getList, HttpError } from "@/lib/api-client";
import type { PostWithAuthor } from "./post-card";

const postQueries = { queryKey: ["posts"] };

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null &&
    "id" in value && isId(value.id) &&
    "name" in value && isText(value.name) &&
    "username" in value && isText(value.username);
}

function isPost(value: unknown): value is PostWithAuthor {
  return typeof value === "object" && value !== null &&
    "id" in value && isId(value.id) &&
    "title" in value && isText(value.title) &&
    "body" in value && isText(value.body) &&
    "user" in value && isUser(value.user) &&
    "userId" in value && value.userId === value.user.id;
}

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: ({ signal }) => getList("/api/users", signal, isUser),
    staleTime: 10 * 60_000,
  });
}

export function usePosts(userId: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: ["posts", userId || "all"],
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      const url = userId ? `/api/posts?userId=${userId}` : "/api/posts";
      const rows = await getList(url, signal, isPost);
      signal.throwIfAborted();

      // Each GET covers an entire author or the whole collection. Reconcile
      // missing posts across filters, including after a lost DELETE response.
      const ids = new Set(rows.map((post) => post.id));
      for (const [key, cached] of client.getQueriesData<PostWithAuthor[]>(postQueries)) {
        if (!cached || key[1] === (userId || "all")) continue;
        const remaining = cached.filter((post) =>
          (userId && String(post.userId) !== userId) || ids.has(post.id)
        );
        if (remaining.length !== cached.length) {
          client.setQueryData(key, remaining, { updatedAt: client.getQueryState(key)?.dataUpdatedAt });
        }
      }
      return rows;
    },
  });
}

export function shouldRefreshAfterDeleteError(error: Error) {
  return !(error instanceof HttpError) || error.status === 404 || error.status >= 500;
}

export function useDeletePost() {
  const client = useQueryClient();

  return useMutation({
    // Never pause a DELETE for automatic execution after reconnection.
    networkMode: "always",
    retry: false,
    mutationFn: async (id: number) => {
      if (!onlineManager.isOnline() || !navigator.onLine) throw new Error("Offline");
      const response = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
        signal: AbortSignal.timeout(15_000),
      });
      if (response.status !== 204) throw new HttpError(response);
    },
    onSuccess: async (_, id) => {
      await client.cancelQueries(postQueries);
      client.setQueriesData<PostWithAuthor[]>(postQueries, (posts) =>
        posts?.filter((post) => post.id !== id)
      );
      void client.invalidateQueries(postQueries);
    },
    onError: async (error) => {
      if (!shouldRefreshAfterDeleteError(error)) return;
      await client.cancelQueries(postQueries);
      void client.invalidateQueries(postQueries);
    },
  });
}
