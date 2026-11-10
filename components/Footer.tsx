import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-neutral-200 mt-auto transition-colors">
      <div className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tighter text-black uppercase">
                VYBE
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
            </Link>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
              A curated platform for discovering, registering, and hosting high-impact gatherings, cultural masterclasses, and executive summits.
            </p>
          </div>

          {/* Column 1: Discovery */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-black uppercase tracking-wider font-mono">
              Discovery
            </h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li>
                <Link href="/events?category=Technology" className="hover:text-black transition-colors">
                  Technology & Future
                </Link>
              </li>
              <li>
                <Link href="/events?category=Business" className="hover:text-black transition-colors">
                  Business & Ventures
                </Link>
              </li>
              <li>
                <Link href="/events?category=Art" className="hover:text-black transition-colors">
                  Art, Design & Architecture
                </Link>
              </li>
              <li>
                <Link href="/events?category=Music" className="hover:text-black transition-colors">
                  Acoustic & Concerts
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-black uppercase tracking-wider font-mono">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li>
                <Link href="/organizer" className="hover:text-black transition-colors">
                  Organizer Studio
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-black transition-colors">
                  Attendee Dashboard
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-black transition-colors">
                  Host an Event
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Standards */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-black uppercase tracking-wider font-mono">
              Architecture
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Designed with strict monochrome restraint. Inspired by editorial Swiss layout systems and industrial design philosophy.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-neutral-200 text-[10px] text-neutral-600 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
              PostgreSQL 17.2 • Next.js
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} VYBE Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Pure White Edition (#FFFFFF)</span>
            <span>•</span>
            <span>Zero Color Accents</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
