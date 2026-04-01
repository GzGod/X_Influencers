import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.join(__dirname, '..', 'server', 'schema.sql');
const datasetPath = path.join(__dirname, '..', 'data', 'bootstrap', 'current.json');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false },
});

const schema = fs.readFileSync(schemaPath, 'utf8');
const dataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));

const client = await pool.connect();

try {
  await client.query('BEGIN');
  await client.query(schema);

  await client.query('DELETE FROM snapshot_metrics');
  await client.query('DELETE FROM relationships');
  await client.query('DELETE FROM profiles');
  await client.query('DELETE FROM snapshots');

  await client.query(
    `INSERT INTO snapshots (id, created_at, last_updated, score_formula, overview)
     VALUES ($1, $2, $3, $4, $5::jsonb)`,
    [
      dataset.snapshot.id,
      dataset.snapshot.createdAt,
      dataset.snapshot.lastUpdated,
      dataset.snapshot.scoreFormula,
      JSON.stringify(dataset.snapshot.overview || []),
    ]
  );

  for (const node of dataset.nodes) {
    await client.query(
      `INSERT INTO profiles (id, handle, payload)
       VALUES ($1, $2, $3::jsonb)`,
      [node.id, node.handle || node.id, JSON.stringify(node)]
    );
  }

  const rankedNodes = [...dataset.nodes].sort((a, b) => (b.followers || 0) - (a.followers || 0));

  for (const [index, node] of rankedNodes.entries()) {
    await client.query(
      `INSERT INTO snapshot_metrics (snapshot_id, handle, followers, rank, rank_change, is_new)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        dataset.snapshot.id,
        node.handle || node.id,
        node.followers || 0,
        index + 1,
        dataset.rankChanges?.[node.handle || node.id] || 0,
        dataset.recentAdditions?.includes(node.handle || node.id) || false,
      ]
    );
  }

  for (const link of dataset.links) {
    await client.query(
      `INSERT INTO relationships (snapshot_id, source_handle, target_handle)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING`,
      [dataset.snapshot.id, link.source, link.target]
    );
  }

  await client.query('COMMIT');
  console.log('Database seeded successfully.');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
