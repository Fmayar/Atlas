import type { SearchFilters, SearchResponse } from '../types/travel';

const API_URL = import.meta.env.VITE_API_URL ?? '';

type AuthResponse = {
  token: string;
  user: { id: number; name: string; email: string; role: 'USER' | 'ADMIN' };
};

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  return request('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
}

export async function searchTravel(token: string, message: string, filters?: SearchFilters): Promise<SearchResponse> {
  return request('/api/travel/search', {
    method: 'POST',
    token,
    body: JSON.stringify({ message, filters })
  });
}

export async function saveTrip(token: string, payload: { name: string; destination: string; estimatedTotal: number; planJson: string }) {
  return request('/api/travel/saved-trips', { method: 'POST', token, body: JSON.stringify(payload) });
}

export async function getSavedTrips(token: string) {
  return request('/api/travel/saved-trips', { token });
}

export async function getRecentSearches(token: string) {
  return request('/api/travel/recent-searches', { token });
}

export async function createBookingRequest(token: string, payload: unknown) {
  return request('/api/travel/booking-requests', { method: 'POST', token, body: JSON.stringify(payload) });
}

export async function getAdminOverview(token: string) {
  return request('/api/admin/overview', { token });
}

async function request(path: string, options: RequestInit & { token?: string } = {}) {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...options.headers
      }
    });
  } catch (error) {
    throw new Error('Could not reach the Atlas backend. Make sure Spring Boot is running on http://127.0.0.1:8080.');
  }
  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';
    const error = contentType.includes('application/json')
      ? await response.json().catch(() => ({ message: '' }))
      : { message: await response.text().catch(() => '') };
    throw new Error(error.message || `Atlas request failed (${response.status}).`);
  }
  return response.json();
}
