'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { EventItem, Registration } from '../../../lib/types';
import { api } from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Tag,
  CheckCircle2,
  ArrowLeft,
  Share2,
  AlertCircle,
} from 'lucide-react';

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const eventId = params.id as string;

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [myRegistration, setMyRegistration] = useState<Registration | null>(null);
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    const loadEventData = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.getEventById(eventId);
        if (res.success && res.data) {
          setEvent(res.data);
        } else {
          setError('Event not found.');
        }

        if (user) {
          const regsRes = await api.getMyRegistrations();
          if (regsRes.success && regsRes.data) {
            const found = regsRes.data.find(
              (r) => r.eventId === eventId && r.status === 'CONFIRMED'
            );
            setMyRegistration(found || null);
          }
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load event details.');
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      loadEventData();
    }
  }, [eventId, user]);

  const handleRegister = async () => {
    if (!user) {
      router.push(`/login?redirect=/events/${eventId}`);
      return;
    }

    try {
      setIsRegistering(true);
      setError(null);
      const res = await api.registerForEvent(eventId);
      if (res.success && res.data) {
        setMyRegistration(res.data);
        setActionSuccess('Registration confirmed successfully.');
        // Refresh event data to update capacity counts
        const updatedEvent = await api.getEventById(eventId);
        if (updatedEvent.data) setEvent(updatedEvent.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to register for event.');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!myRegistration) return;

    try {
      setIsRegistering(true);
      setError(null);
      await api.cancelRegistration(myRegistration.id);
      setMyRegistration(null);
      setActionSuccess('Registration has been cancelled.');
      // Refresh event data
      const updatedEvent = await api.getEventById(eventId);
      if (updatedEvent.data) setEvent(updatedEvent.data);
    } catch (err: any) {
      setError(err.message || 'Failed to cancel registration.');
    } finally {
      setIsRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white min-h-screen py-24 px-6 flex items-center justify-center">
        <div className="text-center space-y-3 font-mono text-xs text-neutral-400 uppercase tracking-widest animate-pulse">
          Retrieving Experience Specifications...
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="bg-white min-h-screen py-24 px-6">
        <div className="max-w-2xl mx-auto border border-neutral-200 rounded-xl p-12 text-center space-y-6">
          <AlertCircle className="w-10 h-10 text-neutral-400 mx-auto" />
          <h2 className="text-2xl font-bold text-black uppercase">Experience Unavailable</h2>
          <p className="text-xs text-neutral-500">{error || 'The requested event record does not exist.'}</p>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-black text-white text-xs font-mono uppercase tracking-wider rounded"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Calendar
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(event.eventDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const registered = event.registeredCount ?? (event._count?.registrations ?? 0);
  const seatsLeft = Math.max(0, event.capacity - registered);
  const isFull = seatsLeft === 0;
  const capacityPercent = Math.min(100, Math.round((registered / event.capacity) * 100));

  return (
    <div className="bg-white min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-xs font-mono text-neutral-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to All Events
          </Link>

          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            ID: {event.id.substring(0, 8)}
          </span>
        </div>

        {/* Action Alert Banner */}
        {actionSuccess && (
          <div className="border border-neutral-300 bg-neutral-50 p-4 rounded-md flex items-center justify-between text-xs font-mono text-black">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-black" />
              {actionSuccess}
            </span>
            <button
              onClick={() => setActionSuccess(null)}
              className="text-neutral-500 hover:text-black font-semibold uppercase"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Grid: Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left 2 Cols: Photography & Description */}
          <div className="lg:col-span-2 space-y-10">
            {/* Header info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded border border-neutral-300 text-xs font-mono uppercase tracking-wider font-semibold text-black">
                  {event.category}
                </span>
                <span className="text-xs font-mono text-neutral-400">
                  Published {new Date(event.createdAt).toLocaleDateString()}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-black tracking-tight uppercase leading-[1.1]">
                {event.title}
              </h1>
            </div>

            {/* High-res monochrome photograph */}
            <div className="aspect-[16/9] w-full bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200">
              <img
                src={event.coverImage || 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200'}
                alt={event.title}
                className="w-full h-full object-cover grayscale contrast-105"
              />
            </div>

            {/* Description & Syllabus */}
            <div className="space-y-6 pt-4 border-t border-neutral-100">
              <h2 className="text-sm font-mono uppercase tracking-widest text-neutral-400">
                Curatorial Brief & Overview
              </h2>
              <div className="text-sm text-neutral-700 leading-relaxed space-y-4 font-normal whitespace-pre-line">
                {event.description}
              </div>
            </div>

            {/* Host info */}
            {event.organizer && (
              <div className="border border-neutral-200 rounded-xl p-6 space-y-3 bg-white">
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block">
                  Hosted by Verified Organizer
                </span>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-base font-bold text-black">{event.organizer.fullName}</h4>
                    <p className="text-xs text-neutral-500 font-mono">{event.organizer.email}</p>
                  </div>
                  <span className="text-xs font-mono text-neutral-400 border border-neutral-200 px-2.5 py-1 rounded">
                    Verified Host
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Col: Booking Card & Specifications */}
          <div className="space-y-8">
            <div className="border border-neutral-300 rounded-xl p-8 bg-white space-y-8 sticky top-28">
              <div className="space-y-1">
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                  Admission Fee
                </span>
                <p className="text-3xl font-extrabold text-black font-mono">
                  {event.price === 0 ? 'Complimentary' : `$${event.price.toFixed(2)}`}
                </p>
              </div>

              {/* Specification Checklist */}
              <div className="space-y-4 pt-4 border-t border-neutral-100 text-xs">
                <div className="flex items-start gap-3 text-neutral-700">
                  <Calendar className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-black block">Date</span>
                    <span className="text-neutral-500 font-mono">{formattedDate}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-neutral-700">
                  <Clock className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-black block">Schedule</span>
                    <span className="text-neutral-500 font-mono">
                      {event.startTime} — {event.endTime}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-neutral-700">
                  <MapPin className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-black block">Venue / Location</span>
                    <span className="text-neutral-500">{event.location}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-neutral-700">
                  <Users className="w-4 h-4 text-black shrink-0 mt-0.5" />
                  <div className="w-full">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-black">Seat Allocation</span>
                      <span className="font-mono text-neutral-600">
                        {registered} / {event.capacity}
                      </span>
                    </div>
                    {/* Capacity progress bar */}
                    <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-black"
                        style={{ width: `${capacityPercent}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400 mt-1 block">
                      {isFull ? 'Sold out completely' : `${seatsLeft} seats remaining`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Booking Actions */}
              <div className="pt-6 border-t border-neutral-100 space-y-3">
                {myRegistration ? (
                  <div className="space-y-3">
                    <div className="border border-neutral-200 bg-neutral-50 p-4 rounded-md text-center space-y-1">
                      <CheckCircle2 className="w-5 h-5 text-black mx-auto" />
                      <p className="text-xs font-bold text-black uppercase font-mono">
                        Confirmed Attendee
                      </p>
                      <p className="text-[11px] text-neutral-500 font-mono">
                        Pass ID: {myRegistration.id.substring(0, 8)}
                      </p>
                    </div>

                    <Link
                      href="/dashboard"
                      className="w-full h-11 flex items-center justify-center text-xs font-mono uppercase tracking-wider bg-black text-white rounded hover:bg-neutral-800 transition-colors"
                    >
                      View in My Tickets
                    </Link>

                    <button
                      onClick={handleCancelRegistration}
                      disabled={isRegistering}
                      className="w-full text-center text-xs font-mono text-neutral-400 hover:text-black py-2"
                    >
                      {isRegistering ? 'Cancelling...' : 'Cancel Registration'}
                    </button>
                  </div>
                ) : isFull ? (
                  <div className="border border-neutral-300 p-4 rounded-md text-center space-y-1">
                    <p className="text-xs font-bold text-black uppercase font-mono">Capacity Reached</p>
                    <p className="text-[11px] text-neutral-500">
                      All allocated places have been claimed for this assembly.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={handleRegister}
                      disabled={isRegistering}
                      className="w-full h-12 flex items-center justify-center text-xs font-mono uppercase tracking-widest bg-black text-white rounded-md hover:bg-neutral-800 transition-colors font-semibold"
                    >
                      {isRegistering
                        ? 'Confirming Transaction...'
                        : user
                        ? 'Confirm Registration'
                        : 'Sign In to Register'}
                    </button>
                    {!user && (
                      <p className="text-[11px] text-neutral-400 text-center font-mono">
                        Free attendee account required for ticket verification.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
