import { env } from '../../config/env.js';
import { createMockRepositories } from './mock-repositories.js';
import type { DataRepositories } from './repository-types.js';

let repos: DataRepositories | null = null;

/**
 * Factory for data repositories.
 * Switch DATA_SOURCE=mongo later and return Mongo* implementations
 * with the same interfaces — services stay unchanged.
 */
export function getRepositories(): DataRepositories {
  if (repos) return repos;

  if (env.dataSource === 'mongo') {
    throw new Error(
      'DATA_SOURCE=mongo is not wired yet. Keep DATA_SOURCE=mock or implement Mongo repositories.',
    );
  }

  repos = createMockRepositories();
  return repos;
}

export type { DataRepositories } from './repository-types.js';
