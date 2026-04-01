import { describe, expect, it } from 'vitest';
import { buildRecommendations, computeSnapshotDiff, filterGraphByMode, normalizeWebsiteUrl } from '../lib/data-utils';
import { GraphData } from '../types';

const graph: GraphData = {
  nodes: [
    { id: 'alpha', name: 'Alpha', group: 'founder', themes: ['Agents'], followers: 1000 },
    { id: 'beta', name: 'Beta', group: 'researcher', themes: ['Agents', 'Research'], followers: 1200 },
    { id: 'gamma', name: 'Gamma', group: 'company', themes: ['Infra'], followers: 900 },
    { id: 'delta', name: 'Delta', group: 'researcher', themes: ['Agents'], followers: 800 },
  ],
  links: [
    { source: 'alpha', target: 'beta' },
    { source: 'beta', target: 'alpha' },
    { source: 'alpha', target: 'gamma' },
    { source: 'delta', target: 'alpha' },
  ],
};

describe('normalizeWebsiteUrl', () => {
  it('keeps existing protocols and adds https when missing', () => {
    expect(normalizeWebsiteUrl('https://openai.com')).toBe('https://openai.com');
    expect(normalizeWebsiteUrl('openai.com')).toBe('https://openai.com');
    expect(normalizeWebsiteUrl('')).toBeUndefined();
  });
});

describe('filterGraphByMode', () => {
  it('returns only outgoing links for the focused profile', () => {
    const result = filterGraphByMode(graph, 'alpha', 'outgoing');
    expect(result.links).toHaveLength(2);
    expect(result.links.every((link) => link.source === 'alpha')).toBe(true);
  });

  it('returns only incoming links for the focused profile', () => {
    const result = filterGraphByMode(graph, 'alpha', 'incoming');
    expect(result.links).toHaveLength(2);
    expect(result.links.every((link) => link.target === 'alpha')).toBe(true);
  });

  it('returns mutual edges for the focused profile', () => {
    const result = filterGraphByMode(graph, 'alpha', 'mutual');
    expect(result.links).toHaveLength(2);
  });
});

describe('computeSnapshotDiff', () => {
  it('finds additions and rank changes', () => {
    const previous = [
      { handle: 'alpha', followers: 100, rank: 2 },
      { handle: 'beta', followers: 100, rank: 1 },
    ];
    const current = [
      { handle: 'alpha', followers: 120, rank: 1 },
      { handle: 'gamma', followers: 80, rank: 2 },
    ];

    expect(computeSnapshotDiff(previous, current)).toEqual({
      additions: ['gamma'],
      removals: ['beta'],
      rankChanges: { alpha: 1 },
    });
  });
});

describe('buildRecommendations', () => {
  it('prioritizes mutuals and shared themes', () => {
    const recommendations = buildRecommendations(graph, 'alpha', 3);
    expect(recommendations[0]?.id).toBe('beta');
    expect(recommendations.some((node) => node.id === 'delta')).toBe(true);
  });
});
