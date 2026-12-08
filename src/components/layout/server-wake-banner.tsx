import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useServerWake } from '@/hooks/useServerWake';

export function ServerWakeBanner() {
  const waking = useServerWake();
  const queryClient = useQueryClient();

  if (!waking) return null;

  return (
    <div className="border-b border-warning/20 bg-warning-soft px-4 py-2">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-center gap-2 text-[13px] text-warning">
        <span className="size-2 animate-pulse rounded-full bg-warning" aria-hidden="true" />
        <span>
          Waking the server… free hosting can take up to a minute. Your request is still in
          progress.
        </span>
        <button
          type="button"
          onClick={() => void queryClient.refetchQueries({ type: 'active' })}
          className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Retry
        </button>
      </div>
    </div>
  );
}
