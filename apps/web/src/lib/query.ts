'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from './api';

export interface Page<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

export const useApi = <T,>(path: string) => useQuery<T>({ queryKey: [path], queryFn: () => api.get<T>(path) });
