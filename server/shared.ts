import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { RepositoryError } from './repositories/types.ts';
import { rateLimitMiddleware } from './security.ts';
import { ROLE_PERMISSIONS, type BlogPostRecord } from './store.ts';

export function validateBody<T>(schema: z.ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }
    req.body = parsed.data;
    next();
  };
}

export function resolvePermissions(roles: string[]): string[] {
  const perms = new Set<string>();
  for (const role of roles) {
    for (const p of ROLE_PERMISSIONS[role] || []) {
      perms.add(p);
    }
  }
  return Array.from(perms);
}

export function isPostPubliclyVisible(post: BlogPostRecord): boolean {
  if (post.status === 'PUBLISHED' && post.isPublished) return true;
  if (post.status === 'SCHEDULED' && post.scheduledFor) {
    return new Date(post.scheduledFor).getTime() <= Date.now();
  }
  return false;
}

export function sendRepositoryError(res: Response, err: unknown, fallback = 'Operation failed'): Response {
  if (err instanceof RepositoryError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  console.error(fallback, err);
  return res.status(500).json({ error: fallback });
}

export const authLimiter = rateLimitMiddleware(40, 15 * 60 * 1000);
export const publicFormLimiter = rateLimitMiddleware(30, 15 * 60 * 1000);
