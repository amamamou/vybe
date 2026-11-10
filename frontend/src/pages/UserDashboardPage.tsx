import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Registration } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  ArrowRight,
  Compass,
} from 'lucide-react';

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');

  const fetchRegistrations = async () => {
    setIsLoading(true);
    try {
      const res = await api.getMyRegistrations();
      if (res.success && res.data) {
        setRegistrations(res.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load your registrations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancel = async (registrationId: string) => {
    if (!window.confirm('Are you sure you want to cancel this registration? Your seat will be made available to other attendees.')) {
      return;
    }

    setCancellingId(registrationId);
    try {
      const res = await api.cancelRegistration(registrationId);
      if (res.success) {
        await fetchRegistrations();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to cancel registration');
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = registrations.filter((r) => {
    if (filter === 'ALL') return true;
    return r.status === filter;
  });

  const confirmedCount = registrations.filter((r) => r.status === 'CONFIRMED').length;
  const cancelledCount = registrations.filter((r) => r.status === 'CANCELLED').length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full min-h-[80vh]">
      {/* Header Profile */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 mb-1">
            <Ticket className="w-4 h-4" />
            <span>Attendee Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome, {user?.fullName}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your booked event tickets and registration history.
          </p>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-4">
          <div className="glass-card px-4 py-3 rounded-2xl border border-slate-800 text-center min-w-[100px]">
            <div className="text-2xl font-black text-purple-400">{confirmedCount}</div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Active Tickets</div>
          </div>
          <div className="glass-card px-4 py-3 rounded-2xl border border-slate-800 text-center min-w-[100px]">
            <div className="text-2xl font-black text-slate-400">{cancelledCount}</div>
            <div className="text-[10px] uppercase font-bold text-slate-500">Cancelled</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          {(['ALL', 'CONFIRMED', 'CANCELLED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === tab
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab === 'ALL' ? 'All Registrations' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <Link
          to="/events"
          className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
        >
          <span>Find more events</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Content Area */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm mb-6">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 glass-card rounded-2xl animate-pulse bg-slate-900" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((reg) => {
            const isConfirmed = reg.status === 'CONFIRMED';
            const eventDate = new Date(reg.event.eventDate).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={reg.id}
                className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-700 transition-all"
              >
                {/* Event Summary */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-800 flex-shrink-0 relative">
                    <img
                      src={
                        reg.event.coverImage ||
                        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={reg.event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                        {reg.event.category}
                      </span>
                      {isConfirmed ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <CheckCircle className="w-3 h-3" />
                          Confirmed
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
                          <XCircle className="w-3 h-3" />
                          Cancelled
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/events/${reg.event.id}`}
                      className="text-base font-bold text-white hover:text-purple-300 transition-colors line-clamp-1"
                    >
                      {reg.event.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" />
                        {eventDate}
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-purple-400" />
                        {reg.event.startTime} - {reg.event.endTime}
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-purple-400" />
                        {reg.event.location}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions & Ticket info */}
                <div className="flex md:flex-col items-center md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Ticket Type</div>
                    <div className="text-xs font-bold text-white">
                      {reg.event.price === 0 ? 'Free Standard Pass' : `$${reg.event.price.toFixed(2)} General Admission`}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/events/${reg.event.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
                    >
                      View Event
                    </Link>

                    {isConfirmed && (
                      <button
                        onClick={() => handleCancel(reg.id)}
                        disabled={cancellingId === reg.id}
                        className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-300 transition-colors"
                      >
                        {cancellingId === reg.id ? 'Cancelling...' : 'Cancel RSVP'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-16 text-center max-w-md mx-auto my-12 border border-slate-800">
          <div className="w-16 h-16 mx-auto rounded-full bg-slate-900 flex items-center justify-center mb-4 text-purple-400">
            <Ticket className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No tickets found</h3>
          <p className="text-xs text-slate-400 mb-6">
            You don't have any {filter !== 'ALL' ? filter.toLowerCase() : ''} event registrations yet.
          </p>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/30"
          >
            <Compass className="w-4 h-4" />
            Discover Events
          </Link>
        </div>
      )}
    </div>
  );
};
