import React from 'react';
import Link from 'next/link';
import { EventItem } from '../lib/types';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';

interface EventCardProps {
  event: EventItem;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const formattedDate = new Date(event.eventDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const registered = event.registeredCount ?? (event._count?.registrations ?? 0);
  const seatsLeft = Math.max(0, event.capacity - registered);
  const isFull = seatsLeft === 0;
  const capacityPercent = Math.min(100, Math.round((registered / event.capacity) * 100));

  return (
    <div className="group bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col hover:border-black transition-all duration-300">
      {/* Event Image */}
      <div className="relative aspect-[16/10] w-full bg-neutral-100 overflow-hidden border-b border-neutral-100">
        <img
          src={event.coverImage || 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200'}
          alt={event.title}
          className="w-full h-full object-cover grayscale contrast-105 group-hover:scale-[1.03] transition-transform duration-500"
        />
        {/* Category Tag */}
        <div className="absolute top-4 left-4">
          <span className="bg-white/95 backdrop-blur-sm text-black border border-neutral-200 px-3 py-1 rounded text-[11px] font-mono uppercase tracking-wider font-semibold shadow-xs">
            {event.category}
          </span>
        </div>
        {/* Status Tag if not published */}
        {event.status !== 'PUBLISHED' && (
          <div className="absolute top-4 right-4">
            <span className="bg-black text-white px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider font-bold">
              {event.status}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-4 text-xs text-neutral-500 font-mono">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-neutral-700" />
              {formattedDate} • {event.startTime}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-neutral-700" />
              {event.location}
            </span>
          </div>

          <h3 className="text-xl font-bold text-black tracking-tight leading-snug group-hover:text-neutral-700 transition-colors line-clamp-2">
            {event.title}
          </h3>

          <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed font-normal">
            {event.description}
          </p>
        </div>

        {/* Footer info: capacity & price */}
        <div className="pt-4 border-t border-neutral-100 space-y-3">
          {/* Capacity Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-neutral-500">Capacity</span>
              <span className={`font-semibold ${isFull ? 'text-black' : 'text-neutral-700'}`}>
                {isFull ? 'Sold Out' : `${seatsLeft} seats left`}
              </span>
            </div>
            <div className="w-full h-1 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-black transition-all duration-300"
                style={{ width: `${capacityPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Pricing & CTA Button */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 block">
                Admission
              </span>
              <span className="text-lg font-bold text-black font-mono">
                {event.price === 0 ? 'Free' : `$${event.price.toFixed(2)}`}
              </span>
            </div>

            <Link
              href={`/events/${event.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:text-neutral-600 transition-colors"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
