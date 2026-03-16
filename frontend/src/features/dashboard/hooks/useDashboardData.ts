'use client';

import { useCallback, useMemo, useState } from 'react';
import { DashboardData, DashboardMockMode, DashboardStatus } from '@/features/dashboard/types';
import { useApiData } from '@/hooks/useApiData';
import { apiClient } from '@/lib/api/client';

const mapStatus = (status: 'idle' | 'loading' | 'success' | 'error'): DashboardStatus => {
  if (status === 'success') return 'ready';
  if (status === 'error') return 'error';
  return 'loading';
};

export function useDashboardData(initialMode: DashboardMockMode = 'ready') {
  const [mode, setMode] = useState<DashboardMockMode>(initialMode);
  const shouldFetch = mode !== 'loading' && mode !== 'error';
  const fetchMode = mode === 'loading' ? 'ready' : mode;

  const fetchDashboard = useCallback(() => apiClient.dashboard.summary(fetchMode), [fetchMode]);
  const { data, status, error, refresh } = useApiData(fetchDashboard, {
    enabled: shouldFetch,
  });

  const derivedStatus: DashboardStatus = mode === 'error' ? 'error' : mode === 'loading' ? 'loading' : mapStatus(status);

  const derivedData = useMemo<DashboardData | null>(() => {
    if (mode === 'loading' || mode === 'error') return null;
    return data ?? null;
  }, [data, mode]);

  const derivedError = mode === 'error' ? 'Dashboard preview forced error' : error;

  return {
    data: derivedData,
    status: derivedStatus,
    error: derivedError,
    mode,
    setMode,
    refresh,
  };
}
