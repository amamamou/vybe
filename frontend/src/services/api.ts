import { ApiResponse, EventItem, Registration, User } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('vybe_token');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.message || (data.errors && data.errors[0]?.message) || 'Something went wrong';
      throw new Error(errorMessage);
    }

    return data;
  }

  // Auth endpoints
  async register(body: { fullName: string; email: string; password: string; role?: string }) {
    return this.request<ApiResponse<{ user: User; token: string }>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async login(body: { email: string; password: string }) {
    return this.request<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async logout() {
    return this.request<ApiResponse<null>>('/auth/logout', {
      method: 'POST',
    });
  }

  async getMe() {
    return this.request<ApiResponse<User>>('/auth/me');
  }

  // Events endpoints
  async getEvents(params?: { search?: string; category?: string; location?: string; startDate?: string; endDate?: string }) {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.category && params.category !== 'All') query.append('category', params.category);
    if (params?.location) query.append('location', params.location);
    if (params?.startDate) query.append('startDate', params.startDate);
    if (params?.endDate) query.append('endDate', params.endDate);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request<ApiResponse<EventItem[]>>(`/events${queryString}`);
  }

  async getEventById(id: string) {
    return this.request<ApiResponse<EventItem>>(`/events/${id}`);
  }

  async getOrganizerEvents() {
    return this.request<ApiResponse<EventItem[]>>('/events/organizer/events');
  }

  async createEvent(eventData: Partial<EventItem>) {
    return this.request<ApiResponse<EventItem>>('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async updateEvent(id: string, eventData: Partial<EventItem>) {
    return this.request<ApiResponse<EventItem>>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(eventData),
    });
  }

  async deleteEvent(id: string) {
    return this.request<ApiResponse<null>>(`/events/${id}`, {
      method: 'DELETE',
    });
  }

  // Registrations endpoints
  async registerForEvent(eventId: string) {
    return this.request<ApiResponse<Registration>>('/registrations', {
      method: 'POST',
      body: JSON.stringify({ eventId }),
    });
  }

  async getMyRegistrations() {
    return this.request<ApiResponse<Registration[]>>('/registrations/my');
  }

  async cancelRegistration(registrationId: string) {
    return this.request<ApiResponse<Registration>>(`/registrations/${registrationId}/cancel`, {
      method: 'PATCH',
    });
  }

  async getEventAttendees(eventId: string) {
    return this.request<ApiResponse<Registration[]>>(`/registrations/event/${eventId}`);
  }
}

export const api = new ApiClient();
