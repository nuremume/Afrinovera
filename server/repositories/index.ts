import { createJsonStoreRepositories } from './jsonStoreRepository.ts';
import type { AfrinoveraRepositories } from './types.ts';

export * from './types.ts';
export { createJsonStoreRepositories } from './jsonStoreRepository.ts';

let defaultRepositories: AfrinoveraRepositories | null = null;

/**
 * Returns the active persistence repository bundle.
 * Stage 2 preserves the JSON file store (server/store.ts) as the active driver
 * while isolating all routes behind repository interfaces ahead of future PostgreSQL cutover.
 */
export function getRepositories(): AfrinoveraRepositories {
  if (!defaultRepositories) {
    defaultRepositories = createJsonStoreRepositories();
  }
  return defaultRepositories;
}

export function resetRepositoriesForTests(): void {
  defaultRepositories = null;
}
