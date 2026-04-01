import {
  GraphData,
  GraphLink,
  GraphNode,
  RelationshipMode,
  SnapshotDiff,
  SnapshotProfileMetrics,
  ThemeTag,
} from '../types';

const THEME_KEYWORDS: Array<{ theme: ThemeTag; keywords: string[] }> = [
  { theme: 'Agents', keywords: ['agent', 'agents', 'agentic'] },
  { theme: 'Open Source', keywords: ['open source', 'oss', 'hugging face', 'github'] },
  { theme: 'Safety', keywords: ['safety', 'alignment', 'evals', 'policy'] },
  { theme: 'Robotics', keywords: ['robotics', 'robot', 'embodied'] },
  { theme: 'Infra', keywords: ['infra', 'inference', 'gpu', 'cuda', 'serving'] },
  { theme: 'Multimodal', keywords: ['multimodal', 'vision', 'video', 'image'] },
  { theme: 'Research', keywords: ['research', 'scientist', 'paper', 'lab', 'professor'] },
  { theme: 'Startup', keywords: ['founder', 'startup', 'building', 'ceo'] },
];

export function normalizeWebsiteUrl(value?: string): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getNodeId(value: string | GraphNode): string {
  return typeof value === 'string' ? value : value.id;
}

function buildIncomingIndex(links: GraphLink[]): Map<string, Set<string>> {
  const incoming = new Map<string, Set<string>>();
  links.forEach((link) => {
    const source = getNodeId(link.source);
    const target = getNodeId(link.target);
    if (!incoming.has(target)) incoming.set(target, new Set<string>());
    incoming.get(target)!.add(source);
  });
  return incoming;
}

function buildOutgoingIndex(links: GraphLink[]): Map<string, Set<string>> {
  const outgoing = new Map<string, Set<string>>();
  links.forEach((link) => {
    const source = getNodeId(link.source);
    const target = getNodeId(link.target);
    if (!outgoing.has(source)) outgoing.set(source, new Set<string>());
    outgoing.get(source)!.add(target);
  });
  return outgoing;
}

export function deriveThemes(node: Pick<GraphNode, 'bio' | 'role' | 'associated' | 'bioTags'>): ThemeTag[] {
  const text = [node.bio, node.role, node.associated, (node.bioTags || []).join(' ')]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const matches = THEME_KEYWORDS
    .filter((entry) => entry.keywords.some((keyword) => text.includes(keyword)))
    .map((entry) => entry.theme);

  return Array.from(new Set(matches));
}

export function filterGraphByMode(
  graph: GraphData,
  focusId: string | undefined,
  mode: RelationshipMode
): GraphData {
  if (!focusId) return graph;

  const outgoing = buildOutgoingIndex(graph.links);
  let allowedLinks = graph.links;

  if (mode === 'outgoing') {
    allowedLinks = graph.links.filter((link) => getNodeId(link.source) === focusId);
  } else if (mode === 'incoming') {
    allowedLinks = graph.links.filter((link) => getNodeId(link.target) === focusId);
  } else if (mode === 'mutual') {
    allowedLinks = graph.links.filter((link) => {
      const source = getNodeId(link.source);
      const target = getNodeId(link.target);
      return (source === focusId || target === focusId) && outgoing.get(target)?.has(source);
    });
  } else if (mode === 'theme') {
    const focus = graph.nodes.find((node) => node.id === focusId);
    const focusThemes = new Set(focus?.themes || []);
    const allowedNodeIds = new Set(
      graph.nodes
        .filter((node) => node.id === focusId || node.themes?.some((theme) => focusThemes.has(theme)))
        .map((node) => node.id)
    );
    allowedLinks = graph.links.filter((link) => {
      const source = getNodeId(link.source);
      const target = getNodeId(link.target);
      return allowedNodeIds.has(source) && allowedNodeIds.has(target);
    });
  }

  const allowedNodeIds = new Set<string>([focusId]);
  allowedLinks.forEach((link) => {
    allowedNodeIds.add(getNodeId(link.source));
    allowedNodeIds.add(getNodeId(link.target));
  });

  return {
    nodes: graph.nodes.filter((node) => allowedNodeIds.has(node.id)),
    links: allowedLinks,
  };
}

export function computeSnapshotDiff(
  previous: SnapshotProfileMetrics[],
  current: SnapshotProfileMetrics[]
): SnapshotDiff {
  const previousMap = new Map(previous.map((item) => [item.handle, item]));
  const currentMap = new Map(current.map((item) => [item.handle, item]));

  const additions = current.filter((item) => !previousMap.has(item.handle)).map((item) => item.handle);
  const removals = previous.filter((item) => !currentMap.has(item.handle)).map((item) => item.handle);

  const rankChanges: Record<string, number> = {};
  current.forEach((item) => {
    const previousItem = previousMap.get(item.handle);
    if (previousItem) {
      rankChanges[item.handle] = previousItem.rank - item.rank;
    }
  });

  return { additions, removals, rankChanges };
}

export function buildRecommendations(graph: GraphData, focusId: string, limit = 5): GraphNode[] {
  const focus = graph.nodes.find((node) => node.id === focusId);
  if (!focus) return [];

  const outgoing = buildOutgoingIndex(graph.links);
  const incoming = buildIncomingIndex(graph.links);
  const focusOutgoing = outgoing.get(focusId) || new Set<string>();
  const focusThemes = new Set(focus.themes || []);

  return graph.nodes
    .filter((node) => node.id !== focusId)
    .map((node) => {
      const isMutual = outgoing.get(node.id)?.has(focusId) && focusOutgoing.has(node.id) ? 3 : 0;
      const themeBoost = node.themes?.some((theme) => focusThemes.has(theme)) ? 2 : 0;
      const sharedOutgoingCount = Array.from(focusOutgoing).filter((target) => outgoing.get(node.id)?.has(target)).length;
      const inboundBoost = Math.min((incoming.get(node.id) || new Set<string>()).size, 2);
      return {
        node,
        score: isMutual + themeBoost + sharedOutgoingCount + inboundBoost,
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (b.node.followers || 0) - (a.node.followers || 0))
    .slice(0, limit)
    .map((entry) => entry.node);
}
