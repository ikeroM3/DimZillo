// lib/api.ts
import type { BuildingSummary, ListingItem } from '@/types/map';
import axios from 'axios';

// Видаляємо стару логіку baseURL
// axios.defaults.baseURL = 'http://localhost:3000/api'

// Створюємо інстанс axios
const nextServer = axios.create({
  baseURL: '/api',
  withCredentials: true, // дозволяє axios працювати з cookie
});

export type RegisterRequest = {
  userName: string;
  email: string;
  password: string;
};
export type User = {
  id: string;
  email: string;
  userName?: string;
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
};
export const register = async (data: RegisterRequest) => {
  const res = await nextServer.post<User>('/auth/register', data);
  return res.data;
};
export type LoginRequest = { email: string; password: string };

export const login = async (data: LoginRequest) => {
  const res = await nextServer.post<User>('/auth/login', data);
  return res.data;
};

export const logout = async () => {
  await nextServer.post('/auth/logout');
};
export const getBuildings = async (query = '') =>
  (await nextServer.get<BuildingSummary[]>('/buildings', { params: new URLSearchParams(query) }))
    .data;

export const getBuildingListings = async (id: string, query = '') =>
  (
    await nextServer.get<ListingItem[]>(`/buildings/${id}/listings`, {
      params: new URLSearchParams(query),
    })
  ).data;
