import { useRef, useState } from "react";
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
import type { PostWithAuthor } from "./post-card";

type Props = {
  post: PostWithAuthor;
  restoreFocus: () => void;
  onCancel: () => void;
  onDeleted: () => void;
  onRefresh: () => void;
};

type Failure = { message: string; refresh?: boolean };

export function DeletePostDialog({ post, restoreFocus, onCancel, onDeleted, onRefresh }: Props) {
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const inFlight = useRef(false);

  async function confirm() {
    if (inFlight.current) return;
    if (failure?.refresh) {
      onRefresh();
      return;
    }

    inFlight.current = true;
    setPending(true);
    setFailure(null);
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 204) {
        onDeleted();
      } else if (response.status === 404 || response.status === 400) {
        setFailure({
          message: response.status === 404
            ? "This post no longer exists. Refresh the list to see the latest posts."
            : "Invalid post ID. Refresh the list and try again.",
          refresh: true,
        });
      } else {
        setFailure({ message: "The server couldn't delete this post. Please try again." });
      }
    } catch {
      setFailure({ message: "Could not confirm deletion. Check your connection and try again." });
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <AlertDialog open onOpenChange={(open) => {
      if (!open && !inFlight.current) onCancel();
    }}>
      <AlertDialogContent
        className="max-h-[90dvh] overflow-y-auto rounded-2xl bg-white sm:data-[size=default]:max-w-md"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          restoreFocus();
        }}
        onEscapeKeyDown={(event) => {
          if (inFlight.current) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <span className="mb-2 grid size-11 place-items-center rounded-full bg-red-50 text-destructive">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <AlertDialogTitle>Delete post?</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere leading-6">
            “{post.title}” by {post.user.name} will be permanently deleted.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {failure && (
          <p role="alert" className="flex gap-2 rounded-lg bg-red-50 p-3 text-sm text-destructive">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {failure.message}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} className="h-11 rounded-lg bg-white">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant={failure?.refresh ? "default" : "destructive"}
            aria-disabled={pending}
            className="h-11 rounded-lg aria-disabled:cursor-wait aria-disabled:opacity-75"
            onClick={(event) => {
              event.preventDefault();
              void confirm();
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
