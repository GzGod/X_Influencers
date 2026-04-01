import { deriveThemes } from './data-utils';
import { GraphNode, ProfileGroup } from '../types';

function categorizeProfile(text: string): ProfileGroup {
  if (/(investor|venture|capital|fund)/i.test(text)) return 'investor';
  if (/(podcast|newsletter|journalist|writer|media)/i.test(text)) return 'media';
  if (/(research|scientist|professor|phd|lab)/i.test(text)) return 'researcher';
  if (/(company|official|lab|platform)/i.test(text)) return 'company';
  return 'founder';
}

export function normalizeXapiProfile(payload: any): GraphNode | null {
  const data = payload?.data;
  if (!data?.screen_name) return null;

  const base: GraphNode = {
    id: String(data.screen_name).toLowerCase(),
    handle: String(data.screen_name),
    name: data.name || data.screen_name,
    group: categorizeProfile(`${data.description || ''} ${data.name || ''}`),
    role: data.professional?.category || '',
    associated: '',
    bio: data.description || '',
    imageUrl: data.avatar || '',
    joinedDate: data.created_at ? new Date(data.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '',
    followers: data.followers_count || data.fast_followers_count || 0,
    following: data.friends_count || 0,
    location: data.location || '',
    website: data.url || data.expanded_url || '',
    bioTags: [],
    verified: data.is_blue_verified ? 'blue' : undefined,
  };

  return {
    ...base,
    themes: deriveThemes(base),
  };
}

export function normalizeXapiRelationshipUsers(payload: any): string[] {
  return (payload?.data?.users || [])
    .map((user: any) => user?.screen_name)
    .filter((value: string | undefined) => Boolean(value));
}
