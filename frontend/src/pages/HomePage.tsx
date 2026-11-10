import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventItem } from '../types';
import { api } from '../services/api';
import { EventCard } from '../components/EventCard';
import { Sparkles, Compass, ShieldCheck, Zap, Users, ArrowRight, Search, Calendar } from 'lucide-react';

const CATEGORIES = [
  { name: 'Technology', icon: '💻', count: 'Conferences & Hackathons' },
  { name: 'Music', icon: '🎵', count: 'Festivals & Live Gigs' },
  { name: 'Business', icon: '📈', count: 'Pitch Nights & Mixers' },
  { name: 'Food & Drink', icon: '🍷', count: 'Tastings & Galas' },
  { name: 'Sports', icon: '🏃', count: 'Marathons & Tournaments' },
  { name: 'Art & Culture', icon: '🎨', count: 'Exhibitions & Workshops' },
];

export const HomePage: React.FC = () => {
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await api.getEvents();
        if (res.success && res.data) {
          // Take top 3-6 upcoming events
          setFeaturedEvents(res.data.slice(0, 6));
        }
      } catch (err) {
        console.error('Failed to load featured events:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvents();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 gradient-glow border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-purple-500/30 text-purple-300 text-xs font-semibold mb-8 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Discover What's Happening Around You</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto mb-6">
            Find your next unforgettable experience with <span className="gradient-text">VYBE</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            The modern event discovery and ticketing platform built for creators, innovators, and communities. From tech summits to indie concerts, experience it all.
          </p>

          {/* Quick Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto mb-12">
            <div className="p-2 glass-panel rounded-2xl flex items-center shadow-2xl shadow-purple-950/40 border border-slate-700/80 focus-within:border-purple-500 transition-colors">
              <Search className="w-5 h-5 text-slate-400 ml-3 mr-2 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by event title, city, or keyword..."
                className="w-full bg-transparent border-none text-white text-sm focus:outline-none placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/30 transition-all hover:scale-105 flex-shrink-0"
              >
                <span>Find Events</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Quick category pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-3xl mx-auto">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.name)}`}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card hover:bg-purple-600/20 hover:border-purple-500/40 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Compass className="w-4 h-4" />
              <span>Handpicked Gatherings</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Trending Upcoming Events
            </h2>
          </div>
          <Link
            to="/events"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 text-sm font-semibold text-purple-400 hover:text-purple-300 group"
          >
            <span>Browse all events</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Event Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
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
        ) : featuredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-2xl p-12 text-center max-w-lg mx-auto">
            <Calendar className="w-12 h-12 text-purple-400 mx-auto mb-4 opacity-60" />
            <h3 className="text-lg font-bold text-white mb-2">No upcoming events yet</h3>
            <p className="text-sm text-slate-400 mb-6">
              Be the first visionary organizer to host an experience on VYBE!
            </p>
            <Link
              to="/organizer?action=new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm"
            >
              Host an Event
            </Link>
          </div>
        )}
      </section>

      {/* Feature Highlights Section */}
      <section className="py-20 border-t border-slate-800/80 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-white tracking-tight mb-4">
              Engineered for seamless event experiences
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Built on PostgreSQL 17 transactions, microsecond query speeds, and rock-solid capacity enforcement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-2xl border border-slate-800/80 relative overflow-hidden group hover:border-purple-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">Guaranteed Registrations</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Atomic database transactions guarantee no overbooking or race conditions, ensuring every attendee gets an authentic confirmed seat.
              </p>
            </div>

            <div className="glass-card p-8 rounded-2xl border border-slate-800/80 relative overflow-hidden group hover:border-pink-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">Instant Discovery</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Filter instantly across categories, dates, and locations with indexed full-text search and real-time remaining seat counters.
              </p>
            </div>

            <div className="glass-card p-8 rounded-2xl border border-slate-800/80 relative overflow-hidden group hover:border-indigo-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-3">Organizer Studio</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Empowering event hosts with robust attendee management, live seat counters, event modifications, and attendee rosters.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
