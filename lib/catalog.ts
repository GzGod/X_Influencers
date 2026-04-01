import {
  CatalogDataset,
  GraphData,
  GraphNode,
  HomePayload,
  MethodologyPayload,
  ProfilePayload,
  RankingItem,
  RankingsPayload,
  RelationshipMode,
} from '../types';
import { buildRecommendations, deriveThemes, filterGraphByMode, normalizeWebsiteUrl } from './data-utils';

function sortProfiles(nodes: GraphNode[]): RankingItem[] {
  return [...nodes]
    .sort((a, b) => (b.followers || 0) - (a.followers || 0))
    .map((node, index) => ({
      ...node,
      rank: index + 1,
    }));
}

function computeCounts(graph: GraphData, focusId: string) {
  const outgoing = graph.links.filter((link) => link.source === focusId).length;
  const incoming = graph.links.filter((link) => link.target === focusId).length;
  const mutual = graph.links.filter((link) => {
    if (link.source !== focusId && link.target !== focusId) return false;
    return graph.links.some((candidate) => candidate.source === link.target && candidate.target === link.source);
  }).length;

  const focus = graph.nodes.find((node) => node.id === focusId);
  const focusThemes = new Set(focus?.themes || []);
  const theme = graph.links.filter((link) => {
    const source = graph.nodes.find((node) => node.id === link.source);
    const target = graph.nodes.find((node) => node.id === link.target);
    return source?.themes?.some((item) => focusThemes.has(item)) && target?.themes?.some((item) => focusThemes.has(item));
  }).length;

  return { outgoing, incoming, mutual, theme };
}

function explainWhyIncluded(profile: RankingItem, counts: ReturnType<typeof computeCounts>) {
  const reasons = [
    `${profile.name} is classified as ${profile.group}, which keeps this profile inside the current AI graph taxonomy.`,
  ];

  if (profile.themes?.length) {
    reasons.push(`Matched topic tags: ${profile.themes.join(', ')}.`);
  }

  if (profile.followers) {
    reasons.push(`Current follower signal is ${profile.followers.toLocaleString()}, which contributes to ranking and visibility.`);
  }

  if (counts.mutual > 0) {
    reasons.push(`Has ${counts.mutual} mutual relationship${counts.mutual === 1 ? '' : 's'} in the captured network.`);
  } else if (counts.outgoing > 0 || counts.incoming > 0) {
    reasons.push(`Appears in the captured follow graph with ${counts.outgoing} outgoing and ${counts.incoming} incoming edges.`);
  }

  return reasons;
}

export function hydrateDataset(dataset: CatalogDataset): CatalogDataset {
  const ranked = sortProfiles(
    dataset.nodes.map((node) => ({
      ...node,
      website: normalizeWebsiteUrl(node.website),
      themes: node.themes?.length ? node.themes : deriveThemes(node),
      isNew: dataset.recentAdditions?.includes(node.handle || node.id),
      rankChange: dataset.rankChanges?.[node.handle || node.id] || 0,
    }))
  );

  return {
    ...dataset,
    nodes: ranked,
  };
}

export function buildHomePayload(dataset: CatalogDataset): HomePayload {
  const hydrated = hydrateDataset(dataset);
  const ranked = sortProfiles(hydrated.nodes);
  const themeCounts = new Map<string, number>();

  ranked.forEach((node) => {
    (node.themes || []).forEach((theme) => {
      themeCounts.set(theme, (themeCounts.get(theme) || 0) + 1);
    });
  });

  return {
    stats: {
      profiles: hydrated.nodes.length,
      relationships: hydrated.links.length,
      lastUpdated: hydrated.snapshot.lastUpdated,
    },
    featuredProfiles: ranked.slice(0, 6),
    recentAdditions: ranked.filter((node) => node.isNew).slice(0, 6),
    risingProfiles: ranked
      .filter((node) => (node.rankChange || 0) > 0)
      .sort((a, b) => (b.rankChange || 0) - (a.rankChange || 0))
      .slice(0, 6),
    featuredThemes: Array.from(themeCounts.entries())
      .map(([theme, count]) => ({ theme: theme as RankingItem['themes'][number], count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    graph: {
      nodes: ranked.slice(0, 40),
      links: hydrated.links.filter((link) =>
        ranked.slice(0, 40).some((node) => node.id === link.source) &&
        ranked.slice(0, 40).some((node) => node.id === link.target)
      ),
    },
  };
}

export function buildRankingsPayload(dataset: CatalogDataset): RankingsPayload {
  const hydrated = hydrateDataset(dataset);
  return {
    items: sortProfiles(hydrated.nodes),
    lastUpdated: hydrated.snapshot.lastUpdated,
  };
}

export function buildProfilePayload(
  dataset: CatalogDataset,
  handle: string,
  mode: RelationshipMode = 'outgoing'
): ProfilePayload | null {
  const hydrated = hydrateDataset(dataset);
  const profile = hydrated.nodes.find((node) => (node.handle || node.id).toLowerCase() === handle.toLowerCase());
  if (!profile) return null;

  const graph = filterGraphByMode(
    { nodes: hydrated.nodes, links: hydrated.links },
    profile.id,
    mode
  );

  return {
    profile,
    graph,
    recommendations: buildRecommendations(
      { nodes: hydrated.nodes, links: hydrated.links },
      profile.id,
      5
    ),
    whyIncluded: explainWhyIncluded(profile, computeCounts({ nodes: hydrated.nodes, links: hydrated.links }, profile.id)),
    relationshipCounts: computeCounts({ nodes: hydrated.nodes, links: hydrated.links }, profile.id),
  };
}

export function buildMethodologyPayload(dataset: CatalogDataset): MethodologyPayload {
  const hydrated = hydrateDataset(dataset);
  const themeSet = new Set(hydrated.nodes.flatMap((node) => node.themes || []));

  return {
    lastUpdated: hydrated.snapshot.lastUpdated,
    scoreFormula: hydrated.snapshot.scoreFormula,
    overview: hydrated.snapshot.overview || [],
    themes: Array.from(themeSet),
    snapshotCount: hydrated.previousSnapshot ? 2 : 1,
  };
}
