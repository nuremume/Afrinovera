import 'dotenv/config';
import { z } from 'zod';

const optionalBooleanFlagSchema = z
  .string()
  .trim()
  .transform((val) => val.toLowerCase())
  .refine((val) => val === '' || val === 'true' || val === 'false', {
    message: 'Expected "true" or "false"',
  });

const rawDbEnvSchema = z.object({
  DATABASE_URL: z.string().trim().optional(),
  DATABASE_SSL: optionalBooleanFlagSchema.optional(),
  DATABASE_SSL_REJECT_UNAUTHORIZED: optionalBooleanFlagSchema.optional(),
  DATABASE_POOL_MAX: z.string().trim().optional(),
});

export interface DatabaseEnvConfig {
  configured: boolean;
  url?: string;
  ssl: boolean | { rejectUnauthorized: boolean };
  poolMax: number;
  validationError?: string;
}

function isValidPostgresUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    const validProtocol =
      parsed.protocol === 'postgresql:' || parsed.protocol === 'postgres:';
    const hasDatabaseName = parsed.pathname.replace(/^\/+/, '').length > 0;
    return validProtocol && Boolean(parsed.hostname) && hasDatabaseName;
  } catch {
    return false;
  }
}

export function resolveSslConfig(
  connectionString?: string,
  explicitSsl?: string,
  rejectUnauthorizedFlag?: string
): boolean | { rejectUnauthorized: boolean } {
  const rejectUnauthorized = rejectUnauthorizedFlag?.toLowerCase() !== 'false';
  const normalized = explicitSsl?.trim().toLowerCase();

  if (normalized === 'true') {
    return { rejectUnauthorized };
  }
  if (normalized === 'false') {
    return false;
  }

  if (connectionString) {
    const lower = connectionString.toLowerCase();
    if (lower.includes('sslmode=require') || lower.includes('sslmode=verify-full')) {
      return { rejectUnauthorized };
    }
  }

  return false;
}

export function resolvePoolMax(rawPoolMax?: string): {
  value: number;
  error?: string;
} {
  if (!rawPoolMax || rawPoolMax.trim() === '') {
    return { value: 10 };
  }
  const parsed = Number(rawPoolMax.trim());
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
    return {
      value: 10,
      error: 'DATABASE_POOL_MAX must be an integer between 1 and 100.',
    };
  }
  return { value: parsed };
}

/**
 * Safely validates optional PostgreSQL environment variables without throwing
 * when DATABASE_URL is absent (for example during frontend builds or while
 * server/store.ts remains the active persistence layer).
 */
export function parseDatabaseEnv(
  env: Record<string, string | undefined> = process.env
): DatabaseEnvConfig {
  const parsed = rawDbEnvSchema.safeParse(env);
  if (!parsed.success) {
    return {
      configured: false,
      ssl: false,
      poolMax: 10,
      validationError: parsed.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; '),
    };
  }

  const poolMaxResult = resolvePoolMax(parsed.data.DATABASE_POOL_MAX);
  const rawUrl = parsed.data.DATABASE_URL || '';

  if (!rawUrl) {
    return {
      configured: false,
      ssl: resolveSslConfig(
        undefined,
        parsed.data.DATABASE_SSL,
        parsed.data.DATABASE_SSL_REJECT_UNAUTHORIZED
      ),
      poolMax: poolMaxResult.value,
      validationError: poolMaxResult.error,
    };
  }

  if (!isValidPostgresUrl(rawUrl)) {
    return {
      configured: false,
      ssl: false,
      poolMax: poolMaxResult.value,
      validationError:
        'DATABASE_URL must be a valid postgresql:// or postgres:// connection URI including host and database name.',
    };
  }

  if (poolMaxResult.error) {
    return {
      configured: false,
      ssl: false,
      poolMax: poolMaxResult.value,
      validationError: poolMaxResult.error,
    };
  }

  return {
    configured: true,
    url: rawUrl,
    ssl: resolveSslConfig(
      rawUrl,
      parsed.data.DATABASE_SSL,
      parsed.data.DATABASE_SSL_REJECT_UNAUTHORIZED
    ),
    poolMax: poolMaxResult.value,
  };
}

export function isDatabaseConfigured(): boolean {
  return parseDatabaseEnv().configured;
}

export function requireDatabaseEnv(): Required<
  Pick<DatabaseEnvConfig, 'url' | 'ssl' | 'poolMax'>
> {
  const env = parseDatabaseEnv();
  if (env.validationError) {
    throw new Error(`Invalid PostgreSQL configuration: ${env.validationError}`);
  }
  if (!env.configured || !env.url) {
    throw new Error(
      'PostgreSQL is not configured (DATABASE_URL is unset). Set DATABASE_URL in your local .env before running database commands.'
    );
  }
  return {
    url: env.url,
    ssl: env.ssl,
    poolMax: env.poolMax,
  };
}
