'use client';

import { useAuthStore } from '@/store/authStore';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';
export const API_PREFIX = '/api/v1';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: Record<string, unknown> | FormData;
  token?: string;
  headers?: Record<string, string>;
};

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const isFormData = (payload?: unknown): payload is FormData => payload instanceof FormData;

export const buildApiUrl = (path: string) => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const base = API_BASE_URL.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (normalizedPath.startsWith(API_PREFIX)) {
    return `${base}${normalizedPath}`;
  }
  return `${base}${API_PREFIX}${normalizedPath}`;
};

export async function httpRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const init: RequestInit = {
    method: options.method ?? 'GET',
  };

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  if (options.body) {
    if (isFormData(options.body)) {
      init.body = options.body;
    } else {
      headers.set('Content-Type', 'application/json');
      init.body = JSON.stringify(options.body);
    }
  }

  init.headers = headers;

  const response = await fetch(buildApiUrl(path), init);
  const text = await response.text();
  const data = text ? safeJsonParse(text) : null;

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      const { logout } = useAuthStore.getState();
      logout();
    }
    throw new ApiError(extractMessage(data) ?? 'Request failed', response.status, data);
  }

  return data as T;
}

const safeJsonParse = (value: string) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const extractMessage = (data: unknown) => {
  if (typeof data === 'string') return data;
  if (data && typeof data === 'object' && 'detail' in data) {
    const detail = (data as { detail?: unknown }).detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0 && typeof detail[0] === 'object') {
      const item = detail[0] as { msg?: string };
      return item.msg;
    }
    if (detail && typeof detail === 'object' && 'message' in (detail as Record<string, unknown>)) {
      const message = (detail as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
  }
  return null;
};

export const isApiUnauthorizedError = (error: unknown) =>
  error instanceof ApiError && (error.status === 401 || error.status === 403);
