import { useState } from 'react';
import type { ReactNode } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  id?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  label = 'Search',
  id,
}: SearchInputProps) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="h-11 w-full rounded-input border border-line bg-surface pl-9 pr-3 text-[15px] text-ink placeholder:text-faint hover:border-line-strong focus:border-primary focus:outline-none"
      />
    </div>
  );
}

interface FilterPanelProps {
  children: ReactNode;
  activeCount?: number;
  onClear?: () => void;
  title?: string;
}

export function FilterPanel({
  children,
  activeCount = 0,
  onClear,
  title = 'Filters',
}: FilterPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2 rounded-input border border-line bg-surface px-4 text-sm font-medium text-ink hover:border-line-strong md:hidden"
        aria-expanded={open}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {title}
        {activeCount > 0 ? (
          <span className="grid size-5 place-items-center rounded-full bg-primary-soft text-[11px] font-semibold text-primary">
            {activeCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <div
        className={cn(
          'md:block',
          open
            ? 'fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-sheet border-t border-line bg-surface p-5 shadow-overlay md:static md:z-auto md:max-h-none md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none'
            : 'hidden',
        )}
      >
        <div className="mb-4 flex items-center justify-between md:hidden">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close filters"
            className="grid size-10 place-items-center rounded-input text-muted hover:bg-surface-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {children}

        <div className="mt-5 flex gap-2 md:hidden">
          {onClear ? (
            <Button variant="secondary" className="flex-1" onClick={onClear}>
              Clear
            </Button>
          ) : null}
          <Button className="flex-1" onClick={() => setOpen(false)}>
            Show results
          </Button>
        </div>
      </div>
    </>
  );
}
