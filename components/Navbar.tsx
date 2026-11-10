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
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-200 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl font-black tracking-tighter text-black uppercase transition-opacity group-hover:opacity-80">
            VYBE
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive ? 'text-black font-semibold' : 'text-neutral-500 hover:text-black'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs font-semibold text-black leading-tight">{user.fullName}</p>
                <p className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="h-10 px-4 text-xs font-medium border border-neutral-200 text-neutral-700 rounded-md hover:border-black hover:text-black transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="h-10 px-4 inline-flex items-center text-xs font-medium text-neutral-600 hover:text-black transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="h-10 px-5 inline-flex items-center gap-1.5 text-xs font-medium bg-black text-white rounded-md hover:bg-neutral-800 transition-colors"
              >
                Get Started
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-black hover:text-neutral-600 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-200 px-6 py-6 space-y-4 animate-in fade-in duration-150">
          <div className="flex flex-col space-y-3">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-black py-1"
            >
              Home
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-neutral-600 hover:text-black py-1"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-100 flex flex-col gap-2">
            {user ? (
              <>
                <div className="py-2">
                  <p className="text-sm font-semibold text-black">{user.fullName}</p>
                  <p className="text-xs text-neutral-500">{user.email} ({user.role})</p>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full h-11 text-center text-sm font-medium border border-neutral-300 rounded-md hover:border-black"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-11 flex items-center justify-center text-sm font-medium border border-neutral-300 rounded-md hover:border-black"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-11 flex items-center justify-center text-sm font-medium bg-black text-white rounded-md"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
