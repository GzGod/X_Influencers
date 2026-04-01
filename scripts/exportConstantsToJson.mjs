import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const constantsPath = path.join(__dirname, '..', 'constants.ts');
const outputDir = path.join(__dirname, '..', 'data', 'bootstrap');
const outputPath = path.join(outputDir, 'current.json');

const content = fs.readFileSync(constantsPath, 'utf8');
const nodesMatch = content.match(/nodes:\s*(\[[\s\S]*?\])\s*,\s*links:/);
const linksMatch = content.match(/links:\s*(\[[\s\S]*?\])\s*\n\};/);
const updatedMatch = content.match(/export const LAST_UPDATED = "([^"]+)"/);

if (!nodesMatch || !linksMatch || !updatedMatch) {
  throw new Error('Could not parse constants.ts');
}

const nodes = JSON.parse(nodesMatch[1]);
const links = JSON.parse(linksMatch[1]);

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(
  outputPath,
  JSON.stringify(
    {
      snapshot: {
        id: 'bootstrap-current',
        createdAt: new Date().toISOString(),
        lastUpdated: updatedMatch[1],
        scoreFormula: 'log10(followers) * seed_connections',
        overview: [
          'Seed accounts are crawled to discover AI-relevant profiles.',
          'Profiles are ranked by followers and relationship centrality.',
        ],
      },
      nodes,
      links,
      recentAdditions: [],
      rankChanges: {},
    },
    null,
    2
  )
);

console.log(`Wrote bootstrap dataset to ${outputPath}`);
