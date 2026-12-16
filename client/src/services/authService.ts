import { api } from './api';
import type { ApiSuccess, User } from '../types';

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post<ApiSuccess<{ token: string; user: User }>>('/auth/login', {
    email,
    password,
  });
  return data.data;
}

export async function fetchMe() {
  const { data } = await api.get<ApiSuccess<User>>('/auth/me');
  return data.data;
}