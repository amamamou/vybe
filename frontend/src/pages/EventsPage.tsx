import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EventItem } from '../types';
import { api } from '../services/api';
import { EventCard } from '../components/EventCard';
import { Search, MapPin, Calendar, Filter, X, RefreshCw } from 'lucide-react';

const CATEGORIES = [
  'All',
  'Technology',
  'Music',
  'Business',
  'Food & Drink',
  'Sports',
  'Art & Culture',
];

export const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state initialized from URL search params
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');

  const fetchEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.getEvents({
        search: searchTerm,
        category: selectedCategory,
        location: locationFilter,
        startDate: startDate || undefined,
      });
      if (res.success && res.data) {
        setEvents(res.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();

    // Sync state with URL params
    const params: Record<string, string> = {};
    if (searchTerm) params.search = searchTerm;
    if (selectedCategory && selectedCategory !== 'All') params.category = selectedCategory;
    if (locationFilter) params.location = locationFilter;
    if (startDate) params.startDate = startDate;
    setSearchParams(params, { replace: true });
  }, [selectedCategory, startDate]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEvents();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setLocationFilter('');
    setStartDate('');
    setSearchParams({});
    setTimeout(() => {
      api.getEvents().then((res) => {
        if (res.success) setEvents(res.data);
      });
    }, 0);
  };

  const hasActiveFilters = searchTerm || selectedCategory !== 'All' || locationFilter || startDate;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full min-h-[80vh]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
          Explore Events
        </h1>
        <p className="text-sm text-slate-400">
          Discover conferences, concerts, workshops, and gatherings tailored for you.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 mb-8 border border-slate-800">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title or keywords..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Location Input */}
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="Filter by city or venue..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Date Input */}
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Action Row & Category Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            {/* Category scrollable row */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <Filter className="w-3.5 h-3.5 text-slate-500 mr-1 flex-shrink-0" />
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                      : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-750'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md shadow-purple-600/30 transition-all hover:scale-105"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm mb-8 text-center">
          {error}
        </div>
      )}

      {/* Events Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 glass-card rounded-2xl animate-pulse p-6 flex flex-col justify-between">
              <div className="h-44 bg-slate-800 rounded-xl" />
              <div className="space-y-3 mt-4">
                <div className="h-4 bg-slate-800 rounded w-1/3" />
                <div className="h-6 bg-slate-800 rounded w-3/4" />
                <div className="h-4 bg-slate-800 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length > 0 ? (
        <div>
          <div className="text-xs text-slate-400 font-medium mb-4">
            Showing <span className="text-white font-bold">{events.length}</span> event{events.length === 1 ? '' : 's'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-16 text-center max-w-md mx-auto my-12">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-800/80 flex items-center justify-center mb-4 text-purple-400">
            <Search className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No events match your criteria</h3>
          <p className="text-sm text-slate-400 mb-6">
            Try adjusting your search terms, changing the category, or clearing filters.
          </p>
          <button
            onClick={clearFilters}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};
