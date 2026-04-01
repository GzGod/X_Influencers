import { describe, expect, it } from 'vitest';
import { buildHomePayload, buildProfilePayload } from '../lib/catalog';
import { CatalogDataset } from '../types';

const dataset: CatalogDataset = {
  snapshot: {
    id: 'snap-current',
    createdAt: '2026-04-01T00:00:00.000Z',
    lastUpdated: 'April 1, 2026',
    scoreFormula: 'log10(followers) * seed_connections',
    overview: ['Seed accounts are crawled for follow relationships.'],
  },
  nodes: [
    {
      id: 'alpha',
      handle: 'alpha',
      name: 'Alpha',
      group: 'founder',
      followers: 1000,
      website: 'alpha.ai',
      themes: ['Agents', 'Startup'],
    },
    {
      id: 'beta',
      handle: 'beta',
      name: 'Beta',
      group: 'researcher',
      followers: 900,
      themes: ['Agents', 'Research'],
    },
    {
      id: 'gamma',
      handle: 'gamma',
      name: 'Gamma',
      group: 'company',
      followers: 800,
      themes: ['Infra'],
    },
  ],
  links: [
    { source: 'alpha', target: 'beta' },
    { source: 'beta', target: 'alpha' },
    { source: 'alpha', target: 'gamma' },
  ],
  recentAdditions: ['gamma'],
  rankChanges: {
    alpha: 2,
    beta: -1,
  },
};

describe('buildHomePayload', () => {
  it('builds home statistics, recent additions, and rising profiles', () => {
    const payload = buildHomePayload(dataset);
    expect(payload.stats.profiles).toBe(3);
    expect(payload.stats.relationships).toBe(3);
    expect(payload.recentAdditions[0]?.id).toBe('gamma');
    expect(payload.risingProfiles[0]?.id).toBe('alpha');
    expect(payload.featuredThemes[0]?.theme).toBe('Agents');
  });
});

describe('buildProfilePayload', () => {
  it('builds a profile view with normalized website and recommendations', () => {
    const payload = buildProfilePayload(dataset, 'alpha', 'outgoing');
    expect(payload?.profile.website).toBe('https://alpha.ai');
    expect(payload?.graph.links).toHaveLength(2);
    expect(payload?.recommendations[0]?.id).toBe('beta');
    expect(payload?.relationshipCounts.outgoing).toBe(2);
    expect(payload?.whyIncluded.length).toBeGreaterThan(0);
  });
});
