import axios from 'axios';
import type { Industry, Metric, ComparisonSummary, Note, IndustryStatus } from './types';

const api = axios.create({ baseURL: 'http://localhost:3001/api' });

export const getIndustries = () => api.get<Industry[]>('/industries').then(r => r.data);
export const getIndustry = (id: string) => api.get<Industry>(`/industries/${id}`).then(r => r.data);
export const createIndustry = (data: Partial<Industry> & { tags?: string[] }) =>
  api.post<Industry>('/industries', data).then(r => r.data);
export const updateIndustryStatus = (id: string, status: IndustryStatus) =>
  api.patch<Industry>(`/industries/${id}/status`, { status }).then(r => r.data);
export const deleteIndustry = (id: string) => api.delete(`/industries/${id}`);

export const getMetrics = (industryId: string) =>
  api.get<Metric[]>(`/metrics/${industryId}`).then(r => r.data);
export const addMetric = (industryId: string, data: Partial<Metric>) =>
  api.post<Metric>(`/metrics/${industryId}`, data).then(r => r.data);
export const getComparisonSummary = () =>
  api.get<ComparisonSummary[]>('/metrics/compare/summary').then(r => r.data);

export const getNotes = (industryId: string) =>
  api.get<Note[]>(`/notes/${industryId}`).then(r => r.data);
export const addNote = (industryId: string, content: string, author?: string) =>
  api.post<Note>(`/notes/${industryId}`, { content, author }).then(r => r.data);
export const deleteNote = (noteId: string) => api.delete(`/notes/${noteId}`);
