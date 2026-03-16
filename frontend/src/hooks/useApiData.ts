'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiStatus } from '@/lib/api/types';

interface Options<T> {
  enabled?: boolean;
  selector?: (data: T) => T;
}

export function useApiData<T>(fetcher: () => Promise<T>, options?: Options<T>) {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<ApiStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);
  const enabled = options?.enabled ?? true;

  const refresh = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setStatus('loading');
    setError(null);
    fetcher()
      .then((response) => {
        if (!active) return;
        const nextData = options?.selector ? options.selector(response) : response;
        setData(nextData);
        setStatus('success');
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setError(err.message ?? 'Something went wrong');
        setData(null);
      });

    return () => {
      active = false;
    };
  }, [fetcher, enabled, requestId, options?.selector]);

  return useMemo(
    () => ({
      data,
      status,
      error,
      refresh,
    }),
    [data, status, error, refresh],
  );
}
