import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { EventItem } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  Clock,
  MapPin,
  Tag,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [registrationSuccess, setRegistrationSuccess] = useState<boolean>(false);
  const [registrationError, setRegistrationError] = useState<string | null>(null);

  const fetchEvent = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const res = await api.getEventById(id);
      if (res.success && res.data) {
        setEvent(res.data);
      }
    } catch (err: any) {
      setError(err.message || 'Event not found');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id, user]);

  const handleRegister = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    if (!id) return;

    setIsRegistering(true);
    setRegistrationError(null);
    try {
      const res = await api.registerForEvent(id);
      if (res.success) {
        setRegistrationSuccess(true);
        // Refresh event data to update seat count and user registration flag
        await fetchEvent();
      }
    } catch (err: any) {
      setRegistrationError(err.message || 'Registration failed');
    } finally {
      setIsRegistering(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/4 mb-6" />
        <div className="h-80 bg-slate-800 rounded-2xl mb-8" />
        <div className="space-y-4">
          <div className="h-8 bg-slate-800 rounded w-2/3" />
          <div className="h-4 bg-slate-800 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 glass-panel rounded-2xl text-center border border-slate-800">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Event Not Found</h2>
        <p className="text-sm text-slate-400 mb-6">
          {error || "The event you are looking for doesn't exist or has been removed."}
        </p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(event.eventDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const percentFull = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
  const isSoldOut = event.isFull || event.availableSeats <= 0;
  const isCancelled = event.status === 'CANCELLED';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back button */}
      <div className="mb-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all events
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Event Hero & Description */}
        <div className="lg:col-span-2 space-y-8">
          {/* Cover Image banner */}
          <div className="relative rounded-3xl overflow-hidden glass-panel h-80 sm:h-96 w-full">
            <img
              src={
                event.coverImage ||
                'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
              }
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-900/90 backdrop-blur-md text-purple-300 border border-purple-500/40">
                <Tag className="w-3.5 h-3.5 inline mr-1 text-purple-400" />
                {event.category}
              </span>
              {isCancelled && (
                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-500/90 text-white">
                  Event Cancelled
                </span>
              )}
            </div>
          </div>

          {/* Title & Core Meta */}
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
              {event.title}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl glass-card border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Date</div>
                  <div className="text-sm font-bold text-white">{formattedDate}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Time</div>
                  <div className="text-sm font-bold text-white">
                    {event.startTime} &ndash; {event.endTime}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:col-span-2">
                <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Location</div>
                  <div className="text-sm font-bold text-white">{event.location}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800">
            <h2 className="text-xl font-bold text-white mb-4">About this Event</h2>
            <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
              {event.description}
            </div>
          </div>

          {/* Organizer Card */}
          {event.organizer && (
            <div className="glass-card p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center font-black text-lg text-white">
                  {event.organizer.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs text-purple-400 font-semibold uppercase tracking-wider">
                    Hosted by
                  </div>
                  <div className="text-base font-bold text-white">{event.organizer.fullName}</div>
                  <div className="text-xs text-slate-400">{event.organizer.email}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Ticket Registration Box */}
        <div className="space-y-6">
          <div className="sticky top-24 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl">
            {/* Price Header */}
            <div className="flex items-baseline justify-between mb-6 pb-6 border-b border-slate-800">
              <div>
                <span className="text-xs uppercase font-semibold text-slate-400">Ticket Price</span>
                <div className="text-3xl font-extrabold text-white mt-1">
                  {event.price === 0 ? (
                    <span className="text-emerald-400 font-black">Free Admission</span>
                  ) : (
                    `$${event.price.toFixed(2)}`
                  )}
                </div>
              </div>

              {/* Status pill */}
              <div>
                {isSoldOut ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/40">
                    Sold Out
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    Registration Open
                  </span>
                )}
              </div>
            </div>

            {/* Capacity tracker */}
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-400">Capacity & Seats</span>
                <span className="text-white font-bold">
                  {event.registeredCount} / {event.capacity} Filled
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    percentFull >= 100
                      ? 'bg-red-500'
                      : percentFull >= 80
                      ? 'bg-amber-500'
                      : 'bg-gradient-to-r from-purple-500 to-indigo-500'
                  }`}
                  style={{ width: `${percentFull}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>{event.availableSeats} available spots</span>
                <span>{percentFull}% Full</span>
              </div>
            </div>

            {/* Registration Error */}
            {registrationError && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs mb-4">
                {registrationError}
              </div>
            )}

            {/* Registration Success Callout */}
            {registrationSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs mb-4 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-200">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Registration Confirmed!</span>
                </div>
                <p>Your spot is secured. You can view and manage your ticket in your dashboard.</p>
                <Link
                  to="/dashboard"
                  className="inline-block mt-2 font-semibold underline text-emerald-300 hover:text-white"
                >
                  View My Tickets &rarr;
                </Link>
              </div>
            )}

            {/* Registration Button states */}
            {event.isUserRegistered ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <div className="text-xs font-bold text-emerald-300">You're attending this event!</div>
                  <div className="text-[11px] text-slate-400">Confirmed registration on file.</div>
                </div>
                <Link
                  to="/dashboard"
                  className="w-full block text-center py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
                >
                  Manage My Registration
                </Link>
              </div>
            ) : isSoldOut ? (
              <button
                disabled
                className="w-full py-3.5 rounded-xl bg-slate-800 text-slate-500 font-bold text-sm cursor-not-allowed"
              >
                Event Sold Out
              </button>
            ) : isCancelled ? (
              <button
                disabled
                className="w-full py-3.5 rounded-xl bg-slate-800 text-red-400 font-bold text-sm cursor-not-allowed"
              >
                Event Cancelled
              </button>
            ) : (
              <button
                onClick={handleRegister}
                disabled={isRegistering}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-sm shadow-xl shadow-purple-600/30 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                {isRegistering ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    <span>Securing Spot...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Register for Event</span>
                  </>
                )}
              </button>
            )}

            <div className="mt-6 pt-6 border-t border-slate-800 text-center">
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Guaranteed immediate reservation backed by atomic PostgreSQL transactions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
