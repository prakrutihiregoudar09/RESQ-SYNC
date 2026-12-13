/**
 * Reusable API client for communicating with the RESQ-SYNC Express backend.
 * Reads base URL from VITE_API_URL (defaults to http://localhost:5000/api).
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

const TOKEN_STORAGE_KEY = 'resq_sync_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(callback) {
  unauthorizedHandler = callback;
}

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Resolves a backend upload path (e.g. /uploads/file.jpg) to a full URL.
 */
export function resolveUploadUrl(filePath) {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  return `${BACKEND_ORIGIN}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
}

/**
 * Core fetch wrapper handling JSON/FormData bodies, auth headers, and clean errors.
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body = null,
    requiresAuth = true,
    tokenOverride = null,
  } = options;

  const headers = {};
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  if (!isFormData && body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  const token = tokenOverride || getStoredToken();
  if (requiresAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body:
        body === null
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      'Unable to reach the RESQ-SYNC backend server. Please confirm the backend is running on port 5000.',
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { message: text } : {};
  }

  if (!response.ok) {
    if (response.status === 401 && requiresAuth && unauthorizedHandler) {
      unauthorizedHandler(payload?.message || 'Session expired.');
    }

    const fieldErrors = Array.isArray(payload?.errors)
      ? payload.errors.map((e) => e.message).join(' ')
      : '';

    const message =
      fieldErrors ||
      payload?.message ||
      `Request failed with status ${response.status}.`;

    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.errors || null;
    throw error;
  }

  return payload;
}
