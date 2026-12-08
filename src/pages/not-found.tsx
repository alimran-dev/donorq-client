import { Link } from 'react-router-dom';
import { Droplet } from 'lucide-react';
import { buttonClassName } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="grid size-16 place-items-center rounded-full bg-primary-soft text-primary">
        <Droplet className="size-7" aria-hidden="true" />
      </div>
      <p className="mt-5 text-[12px] font-medium uppercase tracking-[0.1em] text-primary">404</p>
      <h1 className="mt-1 font-display text-[40px] leading-[1.05] tracking-tight">
        This page has no pulse
      </h1>
      <p className="mt-2 text-sm text-muted">
        The page you were looking for doesn’t exist or was moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className={buttonClassName()}>
          Back home
        </Link>
        <Link to="/requests" className={buttonClassName({ variant: 'secondary' })}>
          Open requests
        </Link>
      </div>
    </div>
  );
}
