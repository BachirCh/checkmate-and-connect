'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import { LogoLink } from '@/components/brand/Logo';

export default function AdminShell({ children, pending }: {
  children: React.ReactNode;
  pending?: { members: number; products: number };
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const closeSidebar = () => setSidebarOpen(false);

  const navLinks: { href: string; label: string; external?: boolean; count?: number }[] = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/members', label: 'Members', count: pending?.members },
    { href: '/admin/products', label: 'Products', count: pending?.products },
    { href: '/admin/feedback', label: 'Feedback' },
    // Studio is hosted by Sanity rather than embedded — see sanity.cli.ts
    {
      href: process.env.SANITY_STUDIO_URL || 'https://c-c.sanity.studio',
      label: 'Studio ↗',
      external: true,
    },
  ];

  // Hide sidebar on login page
  const isLoginPage = pathname === '/admin/login';

  return (
    <div className="min-h-dvh scheme-dark">
      {!isLoginPage && (
        <>
          {/* Hamburger button - mobile only */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="fixed left-4 top-4 z-50 rounded-pill border border-line bg-raised p-2 transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime md:hidden"
            aria-label="Toggle sidebar"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {sidebarOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>

          {/* Mobile overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-canvas/70 z-30 md:hidden"
              onClick={closeSidebar}
            />
          )}

          {/* Sidebar */}
          <aside
            className={`
              fixed left-0 top-0 z-40 h-dvh w-64
              bg-surface border-r border-line
              transition-transform duration-300
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
              md:translate-x-0
            `}
          >
            <div className="flex flex-col h-full p-4">
              {/* Logo */}
              <div className="mb-8 pt-12 md:pt-4">
                <LogoLink />
              </div>

              {/* Navigation */}
              <nav className="flex-1 space-y-2">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(`${link.href}/`));
                  const count = link.count ?? 0;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-label={count > 0 ? `${link.label}, ${count} pending` : undefined}
                      onClick={closeSidebar}
                      {...(link.external
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      className={`
                        flex min-h-9 items-center justify-between gap-2 rounded-input px-3 py-2 text-ui font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime
                        ${
                          isActive
                            ? 'bg-raised text-lime'
                            : 'text-secondary hover:bg-raised hover:text-ink'
                        }
                      `}
                    >
                      {link.label}
                      {count > 0 && (
                        <span aria-hidden="true" className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-lime px-1.5 text-micro font-bold tabular-nums text-canvas">
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Logout button */}
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full rounded-input px-3 py-2 text-left text-ui font-medium text-secondary transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                >
                  Logout
                </button>
              </form>
            </div>
          </aside>
        </>
      )}

      {/* Main content */}
      <main className={isLoginPage ? 'grid min-h-dvh place-items-center p-4 sm:p-8' : 'px-4 pb-8 pt-20 sm:px-8 md:ml-64 md:pt-8'}>{children}</main>
    </div>
  );
}
