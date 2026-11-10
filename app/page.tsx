'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { EventItem } from '../lib/types';
import { api } from '../lib/api';
import { EventCard } from '../components/EventCard';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1400';

const tenets = [
  {
    title: 'Integrity',
    statement: '100% Verified',
    copy: 'Every organizer identity and venue specification is audited prior to publication.',
  },
  {
    title: 'Selectivity',
    statement: 'Atomic Limits',
    copy: 'Real-time transactional seat allocation guarantees intimate attendance with zero overbooking.',
  },
  {
    title: 'Aesthetics',
    statement: 'Monochrome',
    copy: 'Free from commercial clutter, gradient distraction, and aggressive promotional noise.',
  },
];

export default function HomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = [
    'All',
    'Technology',
    'Business',
    'Sports',
    'Food & Culinary',
    'Art & Culture',
    'Music',
  ];

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const params = activeCategory !== 'All' ? { category: activeCategory } : undefined;
        const res = await api.getEvents(params);
        if (res.success && res.data) {
          setEvents(res.data);
        }
      } catch (err) {
        console.error('Failed to load events', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [activeCategory]);

  const featuredEvent = events[0];
  const featuredHref = featuredEvent ? `/events/${featuredEvent.id}` : '/events';
  const featuredImage = featuredEvent?.coverImage || FALLBACK_IMAGE;

  return (
    <div className="bg-white flex flex-col w-full">
      {/* 1. Full-bleed hero photograph */}
      <section className="border-b border-neutral-200">
        <h1 className="sr-only">VYBE — Discover and host curated experiences</h1>
        <Link
          href={featuredHref}
          className="group relative block h-[55vh] min-h-[340px] sm:h-[62vh] lg:h-[calc(100vh-150px)] overflow-hidden bg-neutral-100"
          aria-label={featuredEvent ? `View ${featuredEvent.title}` : 'View the VYBE calendar'}
        >
          <img
            src={featuredImage}
            alt={featuredEvent?.title || 'Featured VYBE experience'}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <span className="absolute left-6 top-6 bg-white/95 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-black">
            Featured / 01
          </span>
          <span className="absolute right-6 top-6 bg-black px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white">
            {featuredEvent?.category || 'Calendar'}
          </span>
        </Link>
      </section>

      {/* 2. Editorial tenets */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
            {tenets.map((tenet, index) => (
              <div
                key={tenet.title}
                className={`py-9 md:py-12 ${
                  index === 0 ? 'md:pr-10' : index === 1 ? 'md:px-10' : 'md:pl-10'
                }`}
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-neutral-400">
                  {String(index + 1).padStart(2, '0')} / {tenet.title}
                </span>
                <p className="mt-5 text-2xl font-bold uppercase tracking-tight text-black">
                  {tenet.statement}
                </p>
                <p className="mt-3 max-w-xs text-xs leading-relaxed text-neutral-500">
                  {tenet.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Selected calendar */}
      <section className="py-16 sm:py-20 px-6 max-w-[1440px] mx-auto w-full space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-neutral-200 pb-6">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-neutral-400">
              02 / Selected Calendar
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-black uppercase tracking-[-0.04em] text-black">
              Current Assemblage
            </h2>
          </div>

          {/* Category chips */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition-all ${
                  activeCategory === cat
                    ? 'bg-black text-white font-semibold'
                    : 'bg-white border border-neutral-200 text-neutral-600 hover:border-black hover:text-black'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-neutral-400">
          <span>
            {loading ? 'Updating index...' : `${String(events.length).padStart(2, '0')} Entries`}
          </span>
          <span>Order / Chronological</span>
        </div>

        {/* Event grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="border border-neutral-200 p-6 space-y-4 animate-pulse"
              >
                <div className="aspect-[16/10] bg-neutral-100" />
                <div className="h-3 bg-neutral-100 w-1/3" />
                <div className="h-5 bg-neutral-100 w-3/4" />
                <div className="h-3 bg-neutral-100 w-1/2" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="border border-neutral-200 p-16 text-center space-y-4">
            <span className="block font-mono text-5xl font-bold text-neutral-200">00</span>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-400">
              No Listings Found
            </p>
            <h3 className="text-xl font-bold uppercase tracking-tight text-black">
              No scheduled experiences in {activeCategory}.
            </h3>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-neutral-500">
              Check back shortly or explore other categories in our active calendar.
            </p>
            <button
              onClick={() => setActiveCategory('All')}
              className="mt-2 px-6 py-2.5 bg-black font-mono text-[9px] uppercase tracking-[0.18em] text-white hover:bg-neutral-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}

        <div className="pt-4">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 border-b border-black pb-1 font-mono text-[9px] uppercase tracking-[0.2em] text-black hover:text-neutral-500 hover:border-neutral-500 transition-colors"
          >
            Browse Complete Archive
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 4. Organizer callout */}
      <section className="bg-black text-white">
        <div className="max-w-[1440px] mx-auto px-6 py-16 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-end">
            <div className="lg:col-span-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-neutral-400">
                03 / For Organizers &amp; Creators
              </span>
              <h2 className="mt-5 text-[clamp(2.25rem,7vw,4.5rem)] font-black uppercase tracking-[-0.05em] leading-[0.92]">
                Build Unforgettable Gatherings.
              </h2>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <p className="max-w-md text-sm leading-relaxed text-neutral-400">
                From executive masterclasses to private symposiums. Take control of your attendee
                rosters, seat allocations, and event presentations with unmatched clarity.
              </p>
              <Link
                href="/organizer"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 bg-white px-7 font-mono text-[10px] uppercase tracking-[0.18em] text-black hover:bg-neutral-200 transition-colors"
              >
                Open Studio Dashboard
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
