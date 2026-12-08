import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onChange: (page: number) => void;
  hasNext?: boolean;
  hasPrev?: boolean;
}

function pageNumbers(page: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) result.push('gap');
    result.push(value);
  });
  return result;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onChange,
  hasNext,
  hasPrev,
}: PaginationProps) {
  if (totalPages <= 0) return null;

  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  const canPrev = hasPrev ?? page > 1;
  const canNext = hasNext ?? page < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-line pt-4 sm:flex-row"
    >
      <p className="text-[13px] text-muted">
        Showing {start}–{end} of {totalItems}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange(page - 1)}
          disabled={!canPrev}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Button>
        <div className="hidden items-center gap-1 sm:flex">
          {pageNumbers(page, totalPages).map((value, index) =>
            value === 'gap' ? (
              <span key={`gap-${index}`} className="px-1 text-muted" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={value}
                type="button"
                onClick={() => onChange(value)}
                aria-current={value === page ? 'page' : undefined}
                className={cn(
                  'grid size-9 place-items-center rounded-input text-sm transition-colors',
                  value === page
                    ? 'bg-primary-soft font-semibold text-primary'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                )}
              >
                {value}
              </button>
            ),
          )}
        </div>
        <span className="px-2 text-[13px] text-muted sm:hidden">
          {page} / {totalPages}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange(page + 1)}
          disabled={!canNext}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
