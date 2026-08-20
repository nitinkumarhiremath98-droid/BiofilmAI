'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, Menu, X, Search, User, Settings, LogOut, FlaskConical } from 'lucide-react';
import { Logo } from './Logo';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/analyze', label: 'Analyze Sample' },
  { href: '/history', label: 'History' },
  { href: '/research', label: 'Research' },
  { href: '/about', label: 'About' },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Hide navbar on landing page (it has its own hero)
  if (pathname === '/') return null;

  return (
    <header
      className={cn(
        'sticky top-0 z-30 backdrop-blur transition-all duration-200',
        scrolled
          ? 'bg-white/85 border-b border-border shadow-[0_1px_0_rgba(18,48,71,0.04)]'
          : 'bg-white/70 border-b border-transparent'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            <Logo size="md" withSubtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-muted'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link href="/analyze" className="hidden sm:inline-flex">
              <Button size="sm" iconLeft={<FlaskConical className="h-4 w-4" />}>
                New Analysis
              </Button>
            </Link>

            <button
              type="button"
              aria-label="Notifications"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink relative"
            >
              <Bell className="h-4.5 w-4.5" strokeWidth={1.8} />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-primary" />
            </button>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="inline-flex items-center gap-2 h-9 pl-1.5 pr-2 rounded-md text-ink-secondary hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
              >
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary-200 to-secondary/40 flex items-center justify-center text-[11px] font-semibold text-primary-700">
                  DR
                </div>
                <span className="text-[13px] font-medium">Dr. Rao</span>
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-lg border border-border bg-white shadow-lifted py-1 animate-fade-in"
                >
                  <div className="px-3 py-2 border-b border-border-subtle">
                    <p className="text-[13px] font-medium text-ink">Dr. Aparna Rao</p>
                    <p className="text-xs text-ink-secondary">Research Coordinator</p>
                  </div>
                  <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-surface-muted">
                    <User className="h-4 w-4 text-ink-secondary" /> Profile
                  </Link>
                  <Link href="/settings" className="flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-surface-muted">
                    <Settings className="h-4 w-4 text-ink-secondary" /> Settings
                  </Link>
                  <div className="border-t border-border-subtle my-1" />
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-surface-muted">
                    <LogOut className="h-4 w-4 text-ink-secondary" /> Sign out
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink"
              aria-label="Toggle menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sheet */}
      {open && (
        <div className="md:hidden border-t border-border bg-white animate-fade-in">
          <nav className="px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-ink hover:bg-surface-muted'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link href="/analyze" className="mt-2">
              <Button size="md" fullWidth iconLeft={<FlaskConical className="h-4 w-4" />}>
                New Analysis
              </Button>
            </Link>
            <Link href="/settings" className="px-3 py-2 text-sm text-ink">
              <span className="inline-flex items-center gap-2">
                <User className="h-4 w-4" /> Profile / Settings
              </span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
