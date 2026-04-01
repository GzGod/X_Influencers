import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { callAction } from './lib/xapiClient.mjs';
import { normalizeXapiProfile, normalizeXapiRelationshipUsers } from '../lib/xapi-normalizers.ts';
import { computeSnapshotDiff } from '../lib/data-utils.ts';

if (!process.env.XAPI_API_KEY) {
  throw new Error('XAPI_API_KEY is required');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', 'data');
const bootstrapPath = path.join(dataDir, 'bootstrap', 'current.json');
const snapshotsDir = path.join(dataDir, 'snapshots');

const currentDataset = JSON.parse(fs.readFileSync(bootstrapPath, 'utf8'));
const seedHandles = (process.env.XAPI_SEEDS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

const handles = seedHandles.length > 0
  ? seedHandles
  : currentDataset.nodes
      .slice(0, Number(process.env.XAPI_SYNC_LIMIT || 30))
      .map((node) => node.handle || node.id);

const dryRun = process.env.XAPI_DRY_RUN === 'true';

async function fetchProfileByHandle(handle) {
  const payload = await callAction('twitter.user_by_screen_name', { screen_name: handle });
  return normalizeXapiProfile(payload);
}

async function fetchFollowingHandles(profile) {
  if (!profile?.id) return [];
  const payload = await callAction('twitter.following', {
    user_id: profile.id,
    count: Number(process.env.XAPI_EDGE_LIMIT || 100),
  });
  return normalizeXapiRelationshipUsers(payload);
}

const updatedProfiles = [];
const profileMap = new Map();

for (const handle of handles) {
  try {
    const profile = await fetchProfileByHandle(handle);
    if (!profile) continue;
    updatedProfiles.push(profile);
    profileMap.set(profile.handle.toLowerCase(), profile);
    console.log(`Fetched @${profile.handle}`);
  } catch (error) {
    console.warn(`Failed to fetch @${handle}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

const links = [];
const knownHandles = new Set(updatedProfiles.map((profile) => profile.handle.toLowerCase()));

for (const profile of updatedProfiles) {
  try {
    const following = await fetchFollowingHandles(profile);
    following.forEach((target) => {
      if (!knownHandles.has(String(target).toLowerCase())) return;
      if (String(target).toLowerCase() === profile.handle.toLowerCase()) return;
      links.push({
        source: profile.handle.toLowerCase(),
        target: String(target).toLowerCase(),
      });
    });
  } catch (error) {
    console.warn(`Failed to fetch following for @${profile.handle}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

updatedProfiles.sort((a, b) => (b.followers || 0) - (a.followers || 0));

const previousMetrics = currentDataset.nodes
  .slice()
  .sort((a, b) => (b.followers || 0) - (a.followers || 0))
  .map((node, index) => ({
    handle: (node.handle || node.id).toLowerCase(),
    followers: node.followers || 0,
    rank: index + 1,
  }));

const currentMetrics = updatedProfiles.map((node, index) => ({
  handle: (node.handle || node.id).toLowerCase(),
  followers: node.followers || 0,
  rank: index + 1,
}));

const diff = computeSnapshotDiff(previousMetrics, currentMetrics);
const snapshotId = `snapshot-${new Date().toISOString().replace(/[:.]/g, '-')}`;

const nextDataset = {
  snapshot: {
    id: snapshotId,
    createdAt: new Date().toISOString(),
    lastUpdated: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    scoreFormula: 'log10(followers) * seed_connections',
    overview: [
      'Profiles are refreshed via xapi Twitter capabilities.',
      'Relationships are reconstructed from the refreshed follow graph.',
    ],
  },
  previousSnapshot: currentDataset.snapshot,
  nodes: updatedProfiles,
  links,
  recentAdditions: diff.additions,
  rankChanges: diff.rankChanges,
};

fs.mkdirSync(snapshotsDir, { recursive: true });
if (!dryRun) {
  fs.writeFileSync(path.join(snapshotsDir, `${snapshotId}.json`), JSON.stringify(nextDataset, null, 2));
  fs.writeFileSync(bootstrapPath, JSON.stringify(nextDataset, null, 2));
  console.log(`Wrote snapshot ${snapshotId} with ${updatedProfiles.length} profiles and ${links.length} links.`);
} else {
  console.log(`Dry run complete for ${snapshotId} with ${updatedProfiles.length} profiles and ${links.length} links.`);
}
