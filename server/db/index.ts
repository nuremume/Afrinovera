import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import {
  isDatabaseConfigured,
  parseDatabaseEnv,
  requireDatabaseEnv,
} from './env.ts';
import * as schema from './schema/index.ts';

export type AfrinoveraDb = NodePgDatabase<typeof schema>;
export { isDatabaseConfigured, parseDatabaseEnv };

declare global {
  var _postgresPool: Pool | undefined;
  var _drizzleDb: AfrinoveraDb | undefined;
}

export function getPool(): Pool {
  if (!global._postgresPool) {
    const dbEnv = requireDatabaseEnv();

    global._postgresPool = new Pool({
      connectionString: dbEnv.url,
      ssl: dbEnv.ssl,
      max: dbEnv.poolMax,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle PostgreSQL pool client:', err);
    });
  }
  return global._postgresPool;
}

export function getDbClient(): AfrinoveraDb {
  if (!global._drizzleDb) {
    global._drizzleDb = drizzle(getPool(), { schema });
  }
  return global._drizzleDb;
}

export async function closePool(): Promise<void> {
  if (global._postgresPool) {
    const pool = global._postgresPool;
    global._postgresPool = undefined;
    global._drizzleDb = undefined;
    await pool.end();
  }
}

export async function withDbErrorHandling<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error('Database query failed:', error);
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
}
