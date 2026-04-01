import { Pool } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false },
    });
  }

  return pool;
}

export async function query<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const currentPool = getPool();
  if (!currentPool) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const result = await currentPool.query(text, values);
  return result.rows as T[];
}
