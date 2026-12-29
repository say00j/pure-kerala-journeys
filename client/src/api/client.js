import { fallbackPackages, filterFallbackPackages } from '../data/localCatalog.js';

const BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

async function request(path, { method, body, token, signal } = {}) {
  let res;
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    res = await fetch(BASE + path, {
      method: method || (body ? 'POST' : 'GET'),
      headers: Object.keys(headers).length ? headers : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError('We could not reach the server. Please call or email us directly to send your request.', 0);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.message || 'Something went wrong. Please try again.', res.status, data?.errors);
  return data;
}

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));

export const api = {
  listPackages: async (params = {}, signal) => {
    try {
      return await request('/packages?' + new URLSearchParams(clean(params)), { signal });
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      // If the backend/database is not running locally, fall back to the local Kerala tour list.
      if (err.status === 0 || err.status >= 500) return filterFallbackPackages(clean(params));
      throw err;
    }
  },
  getPackage: async (slug, signal) => {
    try {
      return await request(`/packages/${encodeURIComponent(slug)}`, { signal });
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      if (err.status === 0 || err.status >= 500) {
        const local = fallbackPackages.find((p) => p.slug === slug);
        if (local) return local;
        throw new ApiError('Package not found', 404);
      }
      throw err;
    }
  },
  sendEnquiry: (body, token) => request('/enquiries', { body, token }),
  createBooking: (body, token) => request('/bookings', { body, token }),
  signup: (body) => request('/auth/signup', { body }),
  login: (body) => request('/auth/login', { body }),
  me: (token, signal) => request('/auth/me', { token, signal }),
  myActivity: (token, signal) => request('/my/activity', { token, signal }),
  adminListPackages: (token) => request('/admin/packages', { token }),
  adminCreatePackage: (body, token) => request('/admin/packages', { method: 'POST', body, token }),
  adminUpdatePackage: (slug, body, token) => request(`/admin/packages/${encodeURIComponent(slug)}`, { method: 'PUT', body, token }),
  adminDeletePackage: (slug, token) => request(`/admin/packages/${encodeURIComponent(slug)}`, { method: 'DELETE', token }),
  adminListEnquiries: (token) => request('/admin/enquiries', { token }),
  adminUpdateEnquiry: (id, body, token) => request(`/admin/enquiries/${encodeURIComponent(id)}`, { method: 'PATCH', body, token }),
  adminListBookings: (token) => request('/admin/bookings', { token }),
  adminUpdateBooking: (id, body, token) => request(`/admin/bookings/${encodeURIComponent(id)}`, { method: 'PATCH', body, token }),
  adminListAdmins: (token) => request('/admin/admins', { token }),
  adminCreateAdmin: (body, token) => request('/admin/admins', { method: 'POST', body, token }),
  adminDeleteAdmin: (email, token) => request(`/admin/admins/${encodeURIComponent(email)}`, { method: 'DELETE', token }),
};
