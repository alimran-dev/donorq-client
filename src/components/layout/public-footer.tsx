import { Link } from 'react-router-dom';
import { Logo } from '@/components/layout/logo';

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-[1120px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">
            Every drop connects. DonorQ helps people find blood quickly and helps donors give
            where it matters.
          </p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Explore</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/donors" className="text-ink hover:text-primary">
                Find donors
              </Link>
            </li>
            <li>
              <Link to="/requests" className="text-ink hover:text-primary">
                Open requests
              </Link>
            </li>
            <li>
              <Link to="/requests/new" className="text-ink hover:text-primary">
                Request blood
              </Link>
            </li>
            <li>
              <Link to="/donor" className="text-ink hover:text-primary">
                Become a donor
              </Link>
            </li>
          </ul>
        </nav>
        <div className="text-sm text-muted">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em]">A note</p>
          <p className="mt-3">
            DonorQ is a frontend for the Blood Donation Platform API. Contact details come from the
            public API — use them only to coordinate a donation.
          </p>
        </div>
      </div>
    </footer>
  );
}
