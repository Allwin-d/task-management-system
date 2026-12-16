import { api } from './api';
import type { ApiSuccess, DashboardStats } from '../types';

export async function fetchDashboardStats() {
  const { data } = await api.get<ApiSuccess<DashboardStats>>('/dashboard/stats');
  return data.data;
}