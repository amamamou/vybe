'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { EventItem } from '../lib/types';
import { api } from '../lib/api';
import { EventCard } from '../components/EventCard';
import { ArrowRight, ArrowUpRight, ShieldCheck, Compass, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Technology', 'Business', 'Sports', 'Food & Culinary', 'Art & Culture', 'Music'];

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

  return (
    <div className="bg-white flex flex-col w-full">
      {/* 1. Hero Section: Editorial Apple/Linear Inspired */}
      <section className="border-b border-neutral-200 py-24 sm:py-32 px-6">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-neutral-200 text-xs font-mono tracking-widest text-neutral-600 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
            VYBE Editorial Edition 2026
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-black tracking-tight leading-[1.08] max-w-4xl mx-auto uppercase">
            Experiences Curated With Restraint.
          </h1>

          <p className="text-base sm:text-xl text-neutral-500 max-w-2xl mx-auto font-normal leading-relaxed">
            Discover premier summits, design masterclasses, and executive assemblies. Strict capacity limits. Verified organizers. Pure signal.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/events"
              className="w-full sm:w-auto h-12 px-8 inline-flex items-center justify-center gap-2 text-sm font-semibold bg-black text-white rounded-md hover:bg-neutral-800 transition-colors"
            >
              Explore Calendar
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/organizer"
              className="w-full sm:w-auto h-12 px-8 inline-flex items-center justify-center gap-2 text-sm font-semibold border border-neutral-300 text-black rounded-md hover:border-black transition-colors"
            >
              Host an Experience
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Platform Tenets / Metrics */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
          <div className="p-8 sm:p-12 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-neutral-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-black" />
              Integrity
            </div>
            <p className="text-2xl font-bold text-black font-mono">100% Verified</p>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Every organizer identity and venue specification is audited prior to publication.
            </p>
          </div>

          <div className="p-8 sm:p-12 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-neutral-400 uppercase tracking-wider">
              <Compass className="w-4 h-4 text-black" />
              Selectivity
            </div>
            <p className="text-2xl font-bold text-black font-mono">Atomic Limits</p>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Real-time transactional seat allocation guarantees intimate attendance with zero overbooking.
            </p>
          </div>

          <div className="p-8 sm:p-12 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs text-neutral-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-black" />
              Aesthetics
            </div>
            <p className="text-2xl font-bold text-black font-mono">Monochrome</p>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Free from commercial clutter, gradient distraction, and aggressive promotional noise.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Featured Events & Category Filter */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 pb-8">
          <div className="space-y-2">
            <span className="text-xs font-mono text-neutral-500 uppercase tracking-widest">
              Selected Calendar
            </span>
            <h2 className="text-3xl font-extrabold text-black tracking-tight uppercase">
              Current Assemblage
            </h2>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all ${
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

        {/* Event Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="border border-neutral-200 rounded-lg p-6 space-y-4 animate-pulse">
                <div className="aspect-[16/10] bg-neutral-100 rounded"></div>
                <div className="h-4 bg-neutral-100 rounded w-1/3"></div>
                <div className="h-6 bg-neutral-100 rounded w-3/4"></div>
                <div className="h-4 bg-neutral-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="border border-neutral-200 rounded-lg p-16 text-center space-y-4">
            <p className="text-sm font-mono text-neutral-400 uppercase tracking-widest">
              No Listings Found
            </p>
            <h3 className="text-xl font-bold text-black">
              No scheduled experiences in {activeCategory}.
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Check back shortly or explore other categories in our active calendar.
            </p>
            <button
              onClick={() => setActiveCategory('All')}
              className="px-5 py-2 text-xs font-medium border border-black text-black rounded hover:bg-neutral-50"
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

        <div className="pt-8 text-center">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-black border-b border-black pb-1 hover:text-neutral-500 hover:border-neutral-500 transition-colors"
          >
            Browse Complete Archive
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 4. Editorial Callout Banner */}
      <section className="border-t border-neutral-200 py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto border border-neutral-300 rounded-2xl p-10 sm:p-16 text-center space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            For Organizers & Creators
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-black tracking-tight uppercase">
            Build Unforgettable Gatherings.
          </h2>
          <p className="text-sm text-neutral-500 max-w-xl mx-auto leading-relaxed">
            From executive masterclasses to private symposiums. Take control of your attendee rosters, seat allocations, and event presentations with unmatched clarity.
          </p>
          <div className="pt-4">
            <Link
              href="/organizer"
              className="inline-flex items-center gap-2 h-12 px-8 text-sm font-semibold bg-black text-white rounded-md hover:bg-neutral-800 transition-colors"
            >
              Open Studio Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
