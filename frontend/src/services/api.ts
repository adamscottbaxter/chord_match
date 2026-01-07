import axios from 'axios';
import type { SearchRequest, SearchResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const findSongs = async (request: SearchRequest): Promise<SearchResponse> => {
  const response = await apiClient.post<SearchResponse>('/api/find-songs', request);
  return response.data;
};

export const checkHealth = async (): Promise<{ status: string }> => {
  const response = await apiClient.get('/api/health');
  return response.data;
};
