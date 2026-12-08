import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  BadgeCheck,
  Bell,
  ClipboardList,
  Droplets,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUnreadCount } from '@/hooks/useNotifications';
import { Logo } from '@/components/layout/logo';
import { NotificationBell } from '@/components/layout/notification-bell';
import { ServerWakeBanner } from '@/components/layout/server-wake-banner';
import { Drawer } from '@/components/ui/drawer';
import { initials } from '@/lib/format';
import { cn } from '@/lib/cn';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
}

function NavSection({
  title,
  items,
  onNavigate,
}: {
  title?: string;
  items: NavItem[];
  onNavigate?: () => void;
}) {
  return (
    <div>
      {title ? (
        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
          {title}
        </p>
      ) : null}
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-input px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                )
              }
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-5 text-white">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const unread = useUnreadCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = user?.role === 'admin';

  const mainItems: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/my-requests', label: 'My requests', icon: ClipboardList },
    { to: '/requests/new', label: 'New request', icon: Plus },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unread },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ];

  const donorItems: NavItem[] = [
    { to: '/donor', label: 'Donor dashboard', icon: Droplets, end: true },
    { to: '/donor/matching', label: 'Matching requests', icon: HeartPulse },
  ];

  const adminItems: NavItem[] = [
    { to: '/admin', label: 'Admin overview', icon: Activity, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/donors', label: 'Verify donors', icon: BadgeCheck },
    { to: '/admin/requests', label: 'All requests', icon: ShieldCheck },
  ];

  const closeMenu = () => setMenuOpen(false);

  const nav = (
    <>
      <div className="flex-1 space-y-6 overflow-y-auto p-3">
        <NavSection items={mainItems} onNavigate={closeMenu} />
        <NavSection title="Donor" items={donorItems} onNavigate={closeMenu} />
        {isAdmin ? <NavSection title="Admin" items={adminItems} onNavigate={closeMenu} /> : null}
      </div>
      <div className="border-t border-line p-3">
        <div className="flex items-center gap-2.5 rounded-input px-2 py-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-[13px] font-semibold text-primary">
            {user ? initials(user.name) : '?'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
            <p className="truncate text-[12px] text-muted">
              {isAdmin ? 'Administrator' : 'Member'}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            className="grid size-9 place-items-center rounded-input text-muted hover:bg-surface-2 hover:text-danger"
          >
            <LogOut className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-input focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:shadow-pop"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Logo to="/dashboard" />
        </div>
        {nav}
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="grid size-11 place-items-center rounded-input text-ink hover:bg-surface-2 lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <div className="lg:hidden">
            <Logo to="/dashboard" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/requests/new"
              className="hidden h-9 items-center rounded-input bg-primary px-4 text-sm font-medium text-white hover:bg-primary-strong sm:inline-flex"
            >
              Request blood
            </Link>
            <NotificationBell />
          </div>
        </header>

        <ServerWakeBanner />

        <main id="main" className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <Drawer open={menuOpen} onClose={closeMenu} title="DonorQ">
        <div className="flex h-full flex-col">
          <div className="px-3 pb-3">
            <Logo to="/dashboard" />
          </div>
          {nav}
        </div>
      </Drawer>
    </div>
  );
}
