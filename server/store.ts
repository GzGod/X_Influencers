import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildHomePayload, buildMethodologyPayload, buildProfilePayload, buildRankingsPayload, hydrateDataset } from '../lib/catalog';
import { CatalogDataset, GraphData, MethodologyPayload, ProfilePayload, RankingsPayload, HomePayload, RelationshipMode } from '../types';
import { query, getPool } from './db';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const bootstrapPath = path.resolve(__dirname, '..', 'data', 'bootstrap', 'current.json');

interface SnapshotRow {
  id: string;
  created_at: string;
  last_updated: string;
  score_formula: string;
  overview: string[];
}

interface ProfileRow {
  payload: string;
}

interface RelationshipRow {
  source_handle: string;
  target_handle: string;
}

interface MetricRow {
  handle: string;
  rank_change: number;
  is_new: boolean;
}

async function loadBootstrapDataset(): Promise<CatalogDataset> {
  const raw = await fs.readFile(bootstrapPath, 'utf8');
  return JSON.parse(raw) as CatalogDataset;
}

async function loadDatabaseDataset(): Promise<CatalogDataset | null> {
  if (!getPool()) {
    return null;
  }

  const snapshots = await query<SnapshotRow>(
    `SELECT id, created_at, last_updated, score_formula, overview
     FROM snapshots
     ORDER BY created_at DESC
     LIMIT 2`
  );

  if (snapshots.length === 0) {
    return null;
  }

  const current = snapshots[0];
  const previous = snapshots[1];

  const [profiles, relationships, metrics] = await Promise.all([
    query<ProfileRow>('SELECT payload::text AS payload FROM profiles'),
    query<RelationshipRow>(
      'SELECT source_handle, target_handle FROM relationships WHERE snapshot_id = $1',
      [current.id]
    ),
    query<MetricRow>(
      'SELECT handle, rank_change, is_new FROM snapshot_metrics WHERE snapshot_id = $1',
      [current.id]
    ),
  ]);

  const metricMap = new Map(metrics.map((item) => [item.handle, item]));
  const nodes = profiles.map((row) => {
    const payload = JSON.parse(row.payload);
    const metric = metricMap.get(payload.handle || payload.id);
    return {
      ...payload,
      rankChange: metric?.rank_change || 0,
      isNew: metric?.is_new || false,
    };
  });

  return {
    snapshot: {
      id: current.id,
      createdAt: current.created_at,
      lastUpdated: current.last_updated,
      scoreFormula: current.score_formula,
      overview: current.overview || [],
    },
    previousSnapshot: previous
      ? {
          id: previous.id,
          createdAt: previous.created_at,
          lastUpdated: previous.last_updated,
          scoreFormula: previous.score_formula,
          overview: previous.overview || [],
        }
      : undefined,
    nodes,
    links: relationships.map((row) => ({
      source: row.source_handle,
      target: row.target_handle,
    })),
    recentAdditions: metrics.filter((item) => item.is_new).map((item) => item.handle),
    rankChanges: Object.fromEntries(metrics.map((item) => [item.handle, item.rank_change])),
  };
}

export async function getDataset(): Promise<CatalogDataset> {
  const databaseDataset = await loadDatabaseDataset();
  if (databaseDataset) {
    return hydrateDataset(databaseDataset);
  }

  return hydrateDataset(await loadBootstrapDataset());
}

export async function getHomePayload(): Promise<HomePayload> {
  return buildHomePayload(await getDataset());
}

export async function getRankingsPayload(): Promise<RankingsPayload> {
  return buildRankingsPayload(await getDataset());
}

export async function getProfilePagePayload(
  handle: string,
  mode: RelationshipMode = 'outgoing'
): Promise<ProfilePayload | null> {
  return buildProfilePayload(await getDataset(), handle, mode);
}

export async function getMethodologyPagePayload(): Promise<MethodologyPayload> {
  return buildMethodologyPayload(await getDataset());
}

export async function getGraphPayload(mode: RelationshipMode = 'outgoing', focus?: string): Promise<GraphData> {
  const dataset = await getDataset();
  if (!focus) {
    return { nodes: dataset.nodes, links: dataset.links };
  }

  const payload = buildProfilePayload(dataset, focus, mode);
  return payload?.graph || { nodes: [], links: [] };
}
