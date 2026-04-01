export type ProfileGroup = 'company' | 'founder' | 'researcher' | 'investor' | 'media';

export type ThemeTag =
  | 'Agents'
  | 'Open Source'
  | 'Safety'
  | 'Robotics'
  | 'Infra'
  | 'Multimodal'
  | 'Research'
  | 'Startup';

export type RelationshipMode = 'outgoing' | 'incoming' | 'mutual' | 'theme';
export type GraphViewMode = '2d' | '3d';

export interface GraphNode {
  id: string;
  name: string;
  group: ProfileGroup;
  role?: string; // Job title or description
  handle?: string; // X (Twitter) username without @
  associated?: string; // Associated company or lab
  val?: number; // Influence score (calculated runtime)
  color?: string; // Visual color
  x?: number;
  y?: number;
  z?: number;
  // New fields
  imageUrl?: string;
  bioTags?: string[];
  joinedDate?: string;
  verified?: 'blue' | 'gold' | 'gray';
  bio?: string; // Short bio from X profile
  followers?: number; // Follower count
  following?: number; // Following count
  location?: string; // Location from X profile
  website?: string; // Website URL from X profile
  themes?: ThemeTag[];
  score?: number;
  rank?: number;
  rankChange?: number;
  isNew?: boolean;
  inboundCount?: number;
  outboundCount?: number;
  mutualCount?: number;
  profileUrl?: string;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  value?: number;
  mode?: RelationshipMode | 'all';
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface InfluencerResponse {
  newNodes: Array<{ 
    name: string; 
    group: ProfileGroup;
    role: string;
    handle: string;
    associated: string;
    bioTags: string[];
    joinedDate: string;
    bio: string;
  }>;
  newLinks: Array<{ source: string; target: string }>;
}

export interface RankingItem extends GraphNode {
  previousRank?: number;
}

export interface HomePayload {
  stats: {
    profiles: number;
    relationships: number;
    lastUpdated: string;
  };
  featuredProfiles: RankingItem[];
  recentAdditions: RankingItem[];
  risingProfiles: RankingItem[];
  featuredThemes: Array<{ theme: ThemeTag; count: number }>;
  graph: GraphData;
}

export interface RankingsPayload {
  items: RankingItem[];
  lastUpdated: string;
}

export interface ProfilePayload {
  profile: RankingItem;
  graph: GraphData;
  recommendations: RankingItem[];
  whyIncluded: string[];
  relationshipCounts: {
    outgoing: number;
    incoming: number;
    mutual: number;
    theme: number;
  };
}

export interface MethodologyPayload {
  lastUpdated: string;
  scoreFormula: string;
  overview: string[];
  themes: ThemeTag[];
  snapshotCount: number;
}

export interface SnapshotProfileMetrics {
  handle: string;
  followers: number;
  rank: number;
}

export interface SnapshotDiff {
  additions: string[];
  removals: string[];
  rankChanges: Record<string, number>;
}

export interface SnapshotMeta {
  id: string;
  createdAt: string;
  lastUpdated: string;
  scoreFormula: string;
  overview?: string[];
}

export interface CatalogDataset {
  snapshot: SnapshotMeta;
  previousSnapshot?: SnapshotMeta;
  nodes: GraphNode[];
  links: GraphLink[];
  recentAdditions?: string[];
  rankChanges?: Record<string, number>;
}
