'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { Registration } from '../../lib/types';
import { api } from '../../lib/api';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Ban,
  ArrowRight,
} from 'lucide-react';

export default function UserDashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');
  const [message, setMessage] = useState<string | null>(null);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await api.getMyRegistrations();
      if (res.success && res.data) {
        setRegistrations(res.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch registrations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login?redirect=/dashboard');
      return;
    }

    if (user) {
      fetchRegistrations();
    }
  }, [user, isLoading]);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you wish to cancel this ticket registration?')) return;

    try {
      const res = await api.cancelRegistration(id);
      if (res.success) {
        setMessage('Registration cancelled successfully.');
        fetchRegistrations();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to cancel registration');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently remove this registration record from your account?')) return;

    try {
      const res = await api.deleteRegistration(id);
      if (res.success) {
        setMessage('Registration record permanently deleted.');
        fetchRegistrations();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete record');
    }
  };

  if (isLoading || loading) {
    return (
      <div className="bg-white min-h-screen py-24 px-6 flex items-center justify-center">
        <p className="font-mono text-xs text-neutral-400 uppercase tracking-widest animate-pulse">
          Retrieving Attendee Passes...
        </p>
      </div>
    );
  }

  const filtered = registrations.filter((r) => {
    if (filter === 'ALL') return true;
    return r.status === filter;
  });

  return (
    <div className="bg-white min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 pb-8">
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
              Attendee Portal
            </span>
            <h1 className="text-4xl font-extrabold text-black tracking-tight uppercase">
              My Passes & Registrations
            </h1>
            <p className="text-xs text-neutral-500 font-mono">
              Account: {user?.fullName} ({user?.email}) • Role: {user?.role}
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-2 h-10 px-5 text-xs font-mono uppercase bg-black text-white rounded hover:bg-neutral-800 transition-colors shrink-0"
          >
            Explore More Gatherings
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Action Message Banner */}
        {message && (
          <div className="border border-neutral-300 bg-neutral-50 p-4 rounded-md flex items-center justify-between text-xs font-mono text-black">
            <span>{message}</span>
            <button
              onClick={() => setMessage(null)}
              className="text-neutral-500 hover:text-black uppercase font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filter Navigation */}
        <div className="flex gap-2">
          {(['ALL', 'CONFIRMED', 'CANCELLED'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3.5 py-1.5 rounded text-xs font-mono uppercase transition-all ${
                filter === status
                  ? 'bg-black text-white font-semibold'
                  : 'bg-white border border-neutral-200 text-neutral-600 hover:border-black hover:text-black'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Pass List */}
        {filtered.length === 0 ? (
          <div className="border border-neutral-200 rounded-xl p-16 text-center space-y-4">
            <Ticket className="w-8 h-8 text-neutral-300 mx-auto" />
            <h3 className="text-xl font-bold text-black uppercase">No Registrations in this View</h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              You do not have any {filter.toLowerCase()} event registrations.
            </p>
            <Link
              href="/events"
              className="inline-flex px-6 py-2.5 bg-black text-white text-xs font-mono uppercase rounded hover:bg-neutral-800"
            >
              Browse Public Events
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((reg) => {
              const formattedDate = new Date(reg.event.eventDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              const isConfirmed = reg.status === 'CONFIRMED';

              return (
                <div
                  key={reg.id}
                  className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between gap-6 hover:border-black transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase border border-neutral-200 px-2.5 py-0.5 rounded text-neutral-600">
                        {reg.event.category}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded font-bold ${
                          isConfirmed ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        {reg.status}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-black leading-snug">
                      <Link href={`/events/${reg.event.id}`} className="hover:underline">
                        {reg.event.title}
                      </Link>
                    </h3>

                    <div className="space-y-2 text-xs text-neutral-500 font-mono">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-black" />
                        <span>{formattedDate} • {reg.event.startTime}</span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-black" />
                        <span>{reg.event.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pass Footer */}
                  <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase">
                        Registration ID
                      </span>
                      <span className="text-xs font-mono font-bold text-black">
                        {reg.id.substring(0, 13)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isConfirmed ? (
                        <button
                          onClick={() => handleCancel(reg.id)}
                          className="h-8 px-3 text-[11px] font-mono uppercase text-neutral-500 border border-neutral-200 rounded hover:border-black hover:text-black transition-colors"
                        >
                          Cancel Pass
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDelete(reg.id)}
                          className="h-8 px-3 inline-flex items-center gap-1 text-[11px] font-mono uppercase text-neutral-500 border border-neutral-200 rounded hover:border-black hover:text-black transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete Record
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
