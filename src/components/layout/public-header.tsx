import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Logo } from '@/components/layout/logo';
import { NotificationBell } from '@/components/layout/notification-bell';
import { Drawer } from '@/components/ui/drawer';
import { buttonClassName } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const publicLinks = [
  { to: '/donors', label: 'Find donors' },
  { to: '/requests', label: 'Blood requests' },
];

export function PublicHeader() {
  const { status, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const authed = status === 'authed';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Public">
          {publicLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'rounded-input px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {authed ? (
            <>
              <NotificationBell />
              <Link to="/dashboard" className={buttonClassName({ variant: 'secondary', size: 'sm' })}>
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className={buttonClassName({ variant: 'ghost', size: 'sm' })}
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={buttonClassName({ variant: 'ghost', size: 'sm' })}>
                Sign in
              </Link>
              <Link to="/requests/new" className={buttonClassName({ size: 'sm' })}>
                Request blood
              </Link>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1 md:hidden">
          {authed ? <NotificationBell /> : null}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="grid size-11 place-items-center rounded-input text-ink hover:bg-surface-2"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu">
        <nav className="space-y-1" aria-label="Mobile">
          {publicLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'block rounded-input px-3 py-3 text-sm font-medium',
                  isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-2',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="my-3 border-t border-line" />
          {authed ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="block rounded-input px-3 py-3 text-sm font-medium text-ink hover:bg-surface-2"
              >
                Dashboard
              </Link>
              <Link
                to="/requests/new"
                onClick={() => setMenuOpen(false)}
                className="block rounded-input px-3 py-3 text-sm font-medium text-ink hover:bg-surface-2"
              >
                Request blood
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2 rounded-input px-3 py-3 text-left text-sm font-medium text-danger hover:bg-danger-soft"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out {user ? `(${user.name})` : ''}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block rounded-input px-3 py-3 text-sm font-medium text-ink hover:bg-surface-2"
              >
                Sign in
              </Link>
              <Link
                to="/requests/new"
                onClick={() => setMenuOpen(false)}
                className="block rounded-input px-3 py-3 text-sm font-medium text-primary hover:bg-primary-soft"
              >
                Request blood
              </Link>
            </>
          )}
        </nav>
      </Drawer>
    </header>
  );
}
