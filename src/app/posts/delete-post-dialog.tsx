import { useRef } from "react";
import { HttpError } from "@/lib/api-client";
import { useOnline } from "./network-status";
import { shouldRefreshAfterDeleteError, useDeletePost } from "./post-queries";
import { CircleAlert, LoaderCircle, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AuthorAvatar } from "./author-avatar";
import type { PostWithAuthor } from "./post-card";

type Props = {
  post: PostWithAuthor;
  restoreFocus: () => void;
  onCancel: () => void;
  onDeleted: () => void;
  onRefresh: () => void;
};

function deletionFailure(error: Error) {
  if (error instanceof HttpError && error.status === 404) {
    return { message: "This post no longer exists. Refresh the list to see the latest posts.", refresh: true };
  }
  if (shouldRefreshAfterDeleteError(error)) {
    return { message: "We couldn’t confirm deletion. Refresh the list to check the post before trying again.", refresh: true };
  }
  if (error instanceof HttpError && error.status === 400) {
    return { message: "Invalid post ID. Refresh the list and try again.", refresh: true };
  }
  return { message: "The server couldn’t delete this post. Please try again.", refresh: false };
}

export function DeletePostDialog({ post, restoreFocus, onCancel, onDeleted, onRefresh }: Props) {
  const online = useOnline();
  const { mutate, isPending: pending, error } = useDeletePost();
  const failure = error && deletionFailure(error);
  const inFlight = useRef(false);

  function confirm() {
    if (!online || pending || inFlight.current) return;
    if (failure?.refresh) {
      onRefresh();
      return;
    }
    inFlight.current = true;
    mutate(post.id, {
      onSuccess: onDeleted,
      onSettled: () => { inFlight.current = false; },
    });
  }

  return (
    <AlertDialog open onOpenChange={(open) => {
      if (!open && !inFlight.current) onCancel();
    }}>
      <AlertDialogContent
        className="max-h-[90dvh] gap-5 overflow-y-auto rounded-2xl border-0 bg-white p-5 shadow-2xl sm:p-6 sm:data-[size=default]:max-w-md"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
        onEscapeKeyDown={(event) => {
          if (inFlight.current) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <span className="mb-2 grid size-11 place-items-center rounded-xl bg-rose-50 text-destructive ring-1 ring-rose-100">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <AlertDialogTitle className="text-xl tracking-tight">Delete post?</AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            This post will be permanently deleted. You can’t undo this action.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-3 rounded-xl border bg-background p-4 wrap-anywhere">
          <p className="text-sm leading-5 font-semibold first-letter:uppercase">{post.title}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AuthorAvatar user={post.user} small />
            {post.user.name}
          </div>
        </div>
        {!online && (
          <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
            You’re offline. Reconnect to continue.
          </p>
        )}
        {failure && (
          <p role="alert" className="feedback flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-relaxed text-rose-800">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {failure.message}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} className="h-11 rounded-xl bg-white px-5">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant={failure?.refresh ? "default" : "destructive"}
            disabled={!online && !pending}
            aria-disabled={pending || !online}
            className="h-11 rounded-xl px-5 aria-disabled:cursor-wait aria-disabled:opacity-75"
            onClick={(event) => {
              event.preventDefault();
              confirm();
            }}
          >
            {pending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
            <span aria-live="polite">
              {pending ? "Deleting…" : failure?.refresh ? "Refresh posts" : failure ? "Try again" : "Delete post"}
            </span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
