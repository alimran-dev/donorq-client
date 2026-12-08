import { CircleAlert, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/errors';

interface QueryErrorProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}

export function QueryError({ error, onRetry, title = 'Could not load this' }: QueryErrorProps) {
  const message =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Something went wrong.';

  return (
    <div className="rounded-card border border-line bg-surface px-6 py-12 text-center">
      <CircleAlert className="mx-auto size-7 text-danger" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{message}</p>
      {onRetry ? (
        <Button variant="secondary" className="mt-5" onClick={onRetry} leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
