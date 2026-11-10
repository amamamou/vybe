export type Role = 'USER' | 'ORGANIZER' | 'ADMIN';
export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';
export type RegistrationStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  createdAt?: string;
  _count?: {
    events: number;
    registrations: number;
  };
}

export interface EventItem {
  id: string;
  organizerId: string;
  organizer?: {
    id: string;
    fullName: string;
    email: string;
  };
  title: string;
  description: string;
  category: string;
  location: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  price: number;
  capacity: number;
  coverImage?: string | null;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
  registeredCount: number;
  availableSeats: number;
  isFull: boolean;
  isUserRegistered?: boolean;
}

export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  registrationDate: string;
  status: RegistrationStatus;
  event: EventItem;
  user?: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  count?: number;
  errors?: { field: string; message: string }[];
}
