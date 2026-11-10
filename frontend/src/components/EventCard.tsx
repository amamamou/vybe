import React from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../types';
import { Calendar, MapPin, Users, ArrowRight, Tag } from 'lucide-react';

interface EventCardProps {
  event: EventItem;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const formattedDate = new Date(event.eventDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const defaultImage =
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

  const isSoldOut = event.isFull || event.availableSeats <= 0;
  const isAlmostFull = !isSoldOut && event.availableSeats <= 15;

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col group hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300 transform hover:-translate-y-1">
      {/* Cover Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
        <img
          src={event.coverImage || defaultImage}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = defaultImage;
          }}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

        {/* Category Pill */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 backdrop-blur-md text-purple-300 border border-purple-500/30">
            <Tag className="w-3 h-3 text-purple-400" />
            {event.category}
          </span>
        </div>

        {/* Availability Badge */}
        <div className="absolute top-3 right-3">
          {isSoldOut ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/90 text-white shadow-lg">
              Sold Out
            </span>
          ) : isAlmostFull ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/90 text-white shadow-lg animate-pulse">
              Only {event.availableSeats} left!
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/90 text-white shadow-lg">
              {event.availableSeats} seats left
            </span>
          )}
        </div>

        {/* Price tag */}
        <div className="absolute bottom-3 right-3">
          <span className="px-3 py-1 rounded-lg text-sm font-extrabold bg-slate-950/90 backdrop-blur-md text-emerald-400 border border-emerald-500/30">
            {event.price === 0 ? 'FREE' : `$${event.price.toFixed(2)}`}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Date & Time */}
          <div className="flex items-center gap-2 text-xs font-medium text-purple-400 mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
            <span>&bull;</span>
            <span>{event.startTime} - {event.endTime}</span>
          </div>

          {/* Event Title */}
          <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-1 mb-2">
            {event.title}
          </h3>

          {/* Event Description snippet */}
          <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
            {event.description}
          </p>
        </div>

        <div>
          {/* Location & Capacity indicators */}
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 mb-4">
            <div className="flex items-center gap-1.5 truncate max-w-[180px]">
              <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400 flex-shrink-0">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              <span>{event.registeredCount}/{event.capacity}</span>
            </div>
          </div>

          {/* Action Link */}
          <Link
            to={`/events/${event.id}`}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-purple-600 text-white transition-all duration-200 group-hover:bg-purple-600/90"
          >
            <span>View Details & Register</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
