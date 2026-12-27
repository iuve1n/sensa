import { getApiBase } from './config.js';

export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const base = getApiBase();
  const url = `${base}${path}`;

  let res;
  try {
    res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    throw new ApiError(
      0,
      `Could not reach Sensa server at ${base || window.location.origin}. Make sure the Express server is running.`
    );
  }

  if (res.status === 204) {
    return null;
  }

  const contentType = res.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    const text = await res.text();
    data = text ? { message: text } : null;
  }

  if (!res.ok) {
    const msg =
      (data && (data.error || data.message)) ||
      `Request failed with status ${res.status}`;
    throw new ApiError(res.status, msg, data);
  }

  return data;
}

export async function listEntries(filters = {}) {
  const params = new URLSearchParams();
  if (filters.pillar) params.set('pillar', filters.pillar);
  if (filters.category) params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  if (filters.limit) params.set('limit', String(filters.limit));

  const qs = params.toString();
  const res = await request(`/api/entries${qs ? `?${qs}` : ''}`, { method: 'GET' });
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.data)) return res.data;
  if (res && Array.isArray(res.entries)) return res.entries;
  return [];
}

export async function getEntryById(id) {
  const res = await request(`/api/entries/${encodeURIComponent(id)}`, { method: 'GET' });
  return res && res.data ? res.data : res;
}

export async function createEntry(payload) {
  const res = await request('/api/entries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res && res.data ? res.data : res;
}

export async function updateEntry(id, payload) {
  const res = await request(`/api/entries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res && res.data ? res.data : res;
}

export async function deleteEntry(id) {
  return request(`/api/entries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
