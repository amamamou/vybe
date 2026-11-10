'use client';

import React, { useEffect, useState } from 'react';
import { EventItem } from '../../lib/types';
import { api } from '../../lib/api';
import { EventCard } from '../../components/EventCard';
import { Search, MapPin, SlidersHorizontal, RotateCcw } from 'lucide-react';

export default function EventsDiscoveryPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');

  const categories = ['All', 'Technology', 'Business', 'Sports', 'Food & Culinary', 'Art & Culture', 'Music'];

  const locations = [
    'All',
    'San Francisco',
    'Austin',
    'New York',
    'Chicago',
    'Denver',
    'Miami',
    'Online',
  ];

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedLocation !== 'All') params.location = selectedLocation;

      const res = await api.getEvents(params);
      if (res.success && res.data) {
        setEvents(res.data);
      }
    } catch (err) {
      console.error('Error searching events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedCategory, selectedLocation]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEvents();
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedLocation('All');
  };

  return (
    <div className="bg-white min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-4 max-w-3xl">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Discovery Index
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-black tracking-tight uppercase">
            All Scheduled Experiences.
          </h1>
          <p className="text-sm text-neutral-500 leading-relaxed">
            Search and filter by discipline, location, or keyword. View verified capacity quotas in real time.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-6">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search by title, keynote, or topic..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-12 pl-11 pr-4 bg-white border border-neutral-200 rounded-md text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none transition-colors"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-6 bg-black text-white text-xs font-mono uppercase tracking-wider rounded-md hover:bg-neutral-800 transition-colors shrink-0"
            >
              Search
            </button>
          </form>

          {/* Filter Chips & Dropdowns */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pt-4 border-t border-neutral-100">
            {/* Category selection */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 block">
                Discipline
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded text-xs font-mono uppercase transition-all ${
                      selectedCategory === cat
                        ? 'bg-black text-white font-semibold'
                        : 'bg-white border border-neutral-200 text-neutral-600 hover:border-black hover:text-black'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Filter */}
            <div className="space-y-2 min-w-[200px]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 block">
                Venue Location
              </span>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full h-9 pl-9 pr-8 bg-white border border-neutral-200 rounded text-xs font-mono text-black focus:border-black focus:outline-none appearance-none cursor-pointer"
                >
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc === 'All' ? 'All Locations' : loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reset Filter Button */}
            {(searchTerm || selectedCategory !== 'All' || selectedLocation !== 'All') && (
              <div className="self-end lg:self-center pt-2">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-black transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Results Metadata */}
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400 border-b border-neutral-100 pb-3">
          <span>{loading ? 'Querying index...' : `${events.length} experiences indexed`}</span>
          <span>Order: Date (Ascending)</span>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="border border-neutral-200 rounded-lg p-6 space-y-4 animate-pulse">
                <div className="aspect-[16/10] bg-neutral-100 rounded"></div>
                <div className="h-4 bg-neutral-100 rounded w-1/3"></div>
                <div className="h-6 bg-neutral-100 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="border border-neutral-200 rounded-xl p-20 text-center space-y-4">
            <SlidersHorizontal className="w-8 h-8 text-neutral-300 mx-auto" />
            <h3 className="text-xl font-bold text-black uppercase">No matching entries</h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              No active events matched your combination of category, location, and query parameters.
            </p>
            <button
              onClick={handleReset}
              className="mt-2 px-6 py-2 text-xs font-mono uppercase bg-black text-white rounded hover:bg-neutral-800"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
