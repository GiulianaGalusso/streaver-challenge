import { useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";
import { WifiOff } from "lucide-react";

const subscribe = (notify: () => void) => onlineManager.subscribe(notify);

export function useOnline() {
  return useSyncExternalStore(subscribe, () => onlineManager.isOnline(), () => true);
}

export function NetworkStatus() {
  const online = useOnline();
  return (
    <div role="status" aria-live="polite" className="sticky top-3 z-20">
      {!online && (
        <p className="feedback mb-4 flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-xs">
          <WifiOff aria-hidden="true" className="size-5 shrink-0" />
          <span><strong>You’re offline.</strong> Only previously loaded results are available. Deleting posts is disabled until you reconnect.</span>
        </p>
      )}
    </div>
  );
}
