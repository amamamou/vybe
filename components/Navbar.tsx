'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    router.push('/login');
  };

  const navLinks = [
    { name: 'Discover', href: '/events' },
    ...(user ? [{ name: 'My Tickets', href: '/dashboard' }] : []),
    ...(user && (user.role === 'ORGANIZER' || user.role === 'ADMIN')
      ? [{ name: 'Studio', href: '/organizer' }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      {/* Utility strip */}
      <div className="hidden sm:block border-b border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-6 h-7 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-neutral-500">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-black" />
            Independent Event Index — Est. 2026
          </span>
          <span className="hidden md:inline">Strict Capacity / Verified Hosts / No Noise</span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6">
        {/* Masthead */}
        <div className="flex items-center justify-between gap-6 py-3 md:py-4">
          <Link href="/" className="group flex items-baseline gap-3" aria-label="VYBE Home">
            <span className="text-[2rem] sm:text-4xl md:text-[2.75rem] font-black uppercase tracking-[-0.07em] leading-none text-black transition-opacity group-hover:opacity-70">
              VYBE
            </span>
            <span className="hidden sm:block self-end mb-1.5 h-1.5 w-1.5 rounded-full bg-black" />
            <span className="hidden lg:block pl-3 border-l border-neutral-200 font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-500 leading-[1.6]">
              Curated
              <br />
              Experiences
            </span>
          </Link>

          {/* Desktop account actions */}
          <div className="hidden md:flex items-center gap-5">
            {user ? (
              <>
                <div className="text-right leading-tight">
                  <p className="text-xs font-semibold text-black">{user.fullName}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-400">
                    {user.role}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="h-9 px-3.5 border border-neutral-300 font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-700 hover:border-black hover:text-black transition-colors"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-500 hover:text-black transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-9 items-center gap-1.5 bg-black px-4 font-mono text-[9px] uppercase tracking-[0.18em] text-white hover:bg-neutral-800 transition-colors"
                >
                  Get Started
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 -mr-2 text-black hover:text-neutral-600 transition-colors"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Desktop index nav */}
        <nav className="hidden md:flex h-11 items-stretch border-t border-neutral-200">
          <div className="flex items-stretch gap-8">
            {navLinks.map((link, index) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    isActive ? 'text-black' : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  <span
                    className={`text-[8px] tracking-normal ${
                      isActive ? 'text-black' : 'text-neutral-400'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={isActive ? 'font-semibold' : ''}>{link.name}</span>
                  {isActive && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black" />}
                </Link>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-400">
            <span className="w-1.5 h-1.5 rounded-full bg-black" />
            Calendar Live / 2026
          </div>
        </nav>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 bg-white">
          <div className="px-6 py-6 space-y-6">
            <div className="border-t border-neutral-200">
              {navLinks.map((link, index) => {
                const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between border-b border-neutral-200 py-3.5"
                  >
                    <span
                      className={`text-lg font-bold uppercase tracking-tight ${
                        isActive ? 'text-black' : 'text-neutral-600'
                      }`}
                    >
                      {link.name}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-2">
              {user ? (
                <>
                  <div className="pb-2">
                    <p className="text-sm font-semibold text-black">{user.fullName}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                      {user.email} / {user.role}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full h-11 border border-neutral-300 font-mono text-[10px] uppercase tracking-[0.16em] text-black hover:border-black transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-11 w-full items-center justify-center border border-neutral-300 font-mono text-[10px] uppercase tracking-[0.16em] text-black hover:border-black transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-11 w-full items-center justify-center gap-1.5 bg-black font-mono text-[10px] uppercase tracking-[0.16em] text-white"
                  >
                    Create Account
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
