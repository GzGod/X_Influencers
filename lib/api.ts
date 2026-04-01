import { GraphData, HomePayload, MethodologyPayload, ProfilePayload, RankingsPayload, RelationshipMode } from '../types';

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function fetchHome(): Promise<HomePayload> {
  return request<HomePayload>('/api/home');
}

export function fetchRankings(): Promise<RankingsPayload> {
  return request<RankingsPayload>('/api/rankings');
}

export function fetchProfile(handle: string, mode: RelationshipMode): Promise<ProfilePayload> {
  return request<ProfilePayload>(`/api/profile/${handle}?mode=${mode}`);
}

export function fetchGraph(mode: RelationshipMode, focus?: string): Promise<GraphData> {
  const params = new URLSearchParams({ mode });
  if (focus) params.set('focus', focus);
  return request<GraphData>(`/api/graph?${params.toString()}`);
}

export function fetchMethodology(): Promise<MethodologyPayload> {
  return request<MethodologyPayload>('/api/methodology');
}
