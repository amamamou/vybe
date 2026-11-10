'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { EventItem, Registration } from '../../lib/types';
import { api } from '../../lib/api';
import {
  Plus,
  Users,
  Calendar,
  DollarSign,
  Edit,
  Trash2,
  X,
  Check,
  AlertCircle,
  Eye,
  ArrowUpRight,
} from 'lucide-react';

export default function OrganizerStudioPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [attendeeModalEvent, setAttendeeModalEvent] = useState<EventItem | null>(null);
  const [attendees, setAttendees] = useState<Registration[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Technology',
    location: '',
    eventDate: '',
    startTime: '09:00',
    endTime: '17:00',
    price: 0,
    capacity: 50,
    coverImage: '',
    status: 'PUBLISHED',
  });

  const categories = ['Technology', 'Business', 'Sports', 'Food & Culinary', 'Art & Culture', 'Music'];

  const fetchOrganizerEvents = async () => {
    try {
      setLoading(true);
      const res = await api.getOrganizerEvents();
      if (res.success && res.data) {
        setEvents(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load organizer events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push('/login?redirect=/organizer');
        return;
      }
      if (user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
        alert('Access restricted to Organizers. Please sign in with an organizer account.');
        router.push('/events');
        return;
      }
      fetchOrganizerEvents();
    }
  }, [user, isLoading]);

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      category: 'Technology',
      location: '',
      eventDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      startTime: '10:00',
      endTime: '16:00',
      price: 0,
      capacity: 50,
      coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200',
      status: 'PUBLISHED',
    });
    setFormError(null);
    setShowCreateModal(true);
  };

  const handleOpenEdit = (event: EventItem) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      category: event.category,
      location: event.location,
      eventDate: new Date(event.eventDate).toISOString().split('T')[0],
      startTime: event.startTime,
      endTime: event.endTime,
      price: event.price,
      capacity: event.capacity,
      coverImage: event.coverImage || '',
      status: event.status,
    });
    setFormError(null);
    setShowCreateModal(true);
  };

  const handleDeleteEvent = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently delete event "${title}"?`)) return;

    try {
      await api.deleteEvent(id);
      fetchOrganizerEvents();
    } catch (err: any) {
      alert(err.message || 'Failed to delete event');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      setFormError(null);

      const payload: any = {
        ...formData,
        price: Number(formData.price),
        capacity: Number(formData.capacity),
        eventDate: new Date(formData.eventDate).toISOString(),
      };

      if (editingEvent) {
        await api.updateEvent(editingEvent.id, payload);
      } else {
        await api.createEvent(payload);
      }

      setShowCreateModal(false);
      fetchOrganizerEvents();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save event');
    } finally {
      setFormLoading(false);
    }
  };

  const handleInspectAttendees = async (event: EventItem) => {
    setAttendeeModalEvent(event);
    try {
      setLoadingAttendees(true);
      const res = await api.getEventAttendees(event.id);
      if (res.success && res.data) {
        setAttendees(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load attendees', err);
    } finally {
      setLoadingAttendees(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="bg-white min-h-screen py-24 px-6 flex items-center justify-center">
        <p className="font-mono text-xs text-neutral-400 uppercase tracking-widest animate-pulse">
          Loading Organizer Studio...
        </p>
      </div>
    );
  }

  // Calculate Metrics
  const totalEvents = events.length;
  const totalAttendees = events.reduce((acc, curr) => acc + (curr.registeredCount || 0), 0);
  const totalRevenue = events.reduce((acc, curr) => acc + (curr.registeredCount || 0) * curr.price, 0);

  return (
    <div className="bg-white min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 pb-8">
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
              Host Studio Dashboard
            </span>
            <h1 className="text-4xl font-extrabold text-black tracking-tight uppercase">
              Organizer Console
            </h1>
            <p className="text-xs text-neutral-500 font-mono">
              Managing experiences published by {user?.fullName} ({user?.email})
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 h-11 px-6 bg-black text-white text-xs font-mono uppercase tracking-wider rounded hover:bg-neutral-800 transition-colors shrink-0 font-semibold"
          >
            <Plus className="w-4 h-4" />
            Publish New Experience
          </button>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 border border-neutral-200 rounded-xl bg-white">
          <div className="p-8 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block">
              Published Experiences
            </span>
            <p className="text-3xl font-extrabold text-black font-mono">{totalEvents}</p>
            <p className="text-xs text-neutral-500">Active listings on platform</p>
          </div>

          <div className="p-8 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block">
              Confirmed Registrations
            </span>
            <p className="text-3xl font-extrabold text-black font-mono">{totalAttendees}</p>
            <p className="text-xs text-neutral-500">Total verified ticket holders</p>
          </div>

          <div className="p-8 space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 block">
              Cumulative Admission
            </span>
            <p className="text-3xl font-extrabold text-black font-mono">${totalRevenue.toFixed(2)}</p>
            <p className="text-xs text-neutral-500">Gross pass value</p>
          </div>
        </div>

        {/* Hosted Events Table */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-black uppercase tracking-tight">
              Curated Event Listings
            </h2>
            <span className="text-xs font-mono text-neutral-400">{events.length} records</span>
          </div>

          {events.length === 0 ? (
            <div className="border border-neutral-200 rounded-xl p-16 text-center space-y-4">
              <Calendar className="w-8 h-8 text-neutral-300 mx-auto" />
              <h3 className="text-xl font-bold text-black uppercase">No Hosted Experiences</h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                You have not published any events yet. Click below to initialize your first experience.
              </p>
              <button
                onClick={handleOpenCreate}
                className="inline-flex px-6 py-2.5 bg-black text-white text-xs font-mono uppercase rounded"
              >
                Create Event
              </button>
            </div>
          ) : (
            <div className="border border-neutral-200 rounded-xl overflow-hidden divide-y divide-neutral-200 bg-white">
              {events.map((event) => {
                const registeredCount = event.registeredCount ?? 0;
                const capacity = event.capacity;
                const percent = Math.min(100, Math.round((registeredCount / capacity) * 100));

                return (
                  <div
                    key={event.id}
                    className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-neutral-50/50 transition-colors"
                  >
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded border border-neutral-300 text-[10px] font-mono uppercase text-black font-semibold">
                          {event.category}
                        </span>
                        <span className="text-xs font-mono text-neutral-400">
                          {new Date(event.eventDate).toLocaleDateString()} • {event.location}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-black leading-snug">
                        {event.title}
                      </h3>

                      <p className="text-xs text-neutral-500 line-clamp-1">
                        {event.description}
                      </p>
                    </div>

                    {/* Stats & Actions */}
                    <div className="flex flex-wrap items-center gap-8 shrink-0">
                      {/* Capacity Indicator */}
                      <div className="w-36 space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-neutral-400">Attendance</span>
                          <span className="font-bold text-black">
                            {registeredCount} / {capacity}
                          </span>
                        </div>
                        <div className="w-full h-1 bg-neutral-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-black"
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="text-right min-w-[70px]">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                          Price
                        </span>
                        <span className="text-sm font-bold text-black font-mono">
                          {event.price === 0 ? 'Free' : `$${event.price}`}
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleInspectAttendees(event)}
                          className="h-9 px-3 border border-neutral-200 rounded text-xs font-mono text-neutral-700 hover:border-black hover:text-black transition-colors inline-flex items-center gap-1.5"
                          title="View attendee list"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Roster ({registeredCount})
                        </button>

                        <button
                          onClick={() => handleOpenEdit(event)}
                          className="h-9 px-3 border border-neutral-200 rounded text-xs font-mono text-neutral-700 hover:border-black hover:text-black transition-colors inline-flex items-center gap-1.5"
                          title="Edit event"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteEvent(event.id, event.title)}
                          className="h-9 w-9 border border-neutral-200 rounded text-neutral-400 hover:border-black hover:text-black transition-colors inline-flex items-center justify-center"
                          title="Delete event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal: Create / Edit Event */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-6">
            <div className="bg-white border border-neutral-300 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 space-y-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <h3 className="text-xl font-bold text-black uppercase tracking-tight">
                  {editingEvent ? 'Modify Event Specification' : 'Publish New Experience'}
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 text-neutral-400 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="border border-neutral-300 bg-neutral-50 p-4 rounded text-xs text-black font-mono flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Architectural Photography Masterclass"
                    className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                    Curatorial Description
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed overview and learning outcomes..."
                    className="w-full p-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      Discipline / Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      Venue Location
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g. San Francisco or Virtual"
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.eventDate}
                      onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      Start Time
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="10:00"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      End Time
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="16:00"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      Admission Price ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                      Seat Capacity Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                      className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-neutral-700 block">
                    Photograph URL
                  </label>
                  <input
                    type="url"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full h-11 px-3.5 bg-white border border-neutral-200 rounded text-sm text-black focus:border-black focus:outline-none"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="h-11 px-5 border border-neutral-200 text-xs font-mono uppercase text-neutral-700 rounded hover:border-black"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="h-11 px-6 bg-black text-white text-xs font-mono uppercase rounded font-semibold hover:bg-neutral-800"
                  >
                    {formLoading ? 'Persisting...' : editingEvent ? 'Save Modifications' : 'Publish Experience'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Attendee Roster */}
        {attendeeModalEvent && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-6">
            <div className="bg-white border border-neutral-300 rounded-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto p-8 space-y-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-black uppercase tracking-tight">
                    Attendee Roster
                  </h3>
                  <p className="text-xs text-neutral-500 font-mono truncate max-w-sm">
                    {attendeeModalEvent.title}
                  </p>
                </div>
                <button
                  onClick={() => setAttendeeModalEvent(null)}
                  className="p-1 text-neutral-400 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loadingAttendees ? (
                <div className="py-12 text-center font-mono text-xs text-neutral-400 uppercase tracking-widest animate-pulse">
                  Querying verified registrations...
                </div>
              ) : attendees.length === 0 ? (
                <div className="py-12 text-center space-y-2 border border-neutral-200 rounded-lg">
                  <p className="text-sm font-bold text-black uppercase">No Confirmed Attendees Yet</p>
                  <p className="text-xs text-neutral-500">
                    Registration passes claimed by attendees will appear here in real time.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-lg overflow-hidden">
                  {attendees.map((att, idx) => (
                    <div key={att.id} className="p-4 flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-black block">{att.user?.fullName}</span>
                        <span className="text-neutral-500 font-mono">{att.user?.email}</span>
                      </div>
                      <div className="text-right font-mono text-neutral-400 text-[11px]">
                        <span>Pass #{idx + 1}</span>
                        <span className="block text-[10px]">
                          {new Date(att.registrationDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setAttendeeModalEvent(null)}
                  className="h-10 px-5 bg-black text-white text-xs font-mono uppercase rounded hover:bg-neutral-800"
                >
                  Close Roster
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
