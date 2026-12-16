import { api } from './api';
import type { ApiSuccess, TeamMember } from '../types';

export async function fetchTeamMembers() {
  const { data } = await api.get<ApiSuccess<TeamMember[]>>('/users');
  return data.data;
}

export async function createTeamMember(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const { data } = await api.post<ApiSuccess<TeamMember>>('/users', payload);
  return data.data;
}