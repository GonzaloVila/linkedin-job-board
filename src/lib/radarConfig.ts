import { sql } from './db';
import type { Branch } from './radarInput';

export type CategoryRow = {
  slug: string;
  branch: Branch;
  name: string;
  strong: string[];
  weak: string[];
  enabled: boolean;
};

export type SearchRow = {
  id: number;
  branch: Branch;
  label: string;
  enabled: boolean;
};

/** Null until the database has these tables. */
async function orNull<T>(query: PromiseLike<T>): Promise<T | null> {
  try {
    return await query;
  } catch (err) {
    // 42P01: undefined table.
    if ((err as { code?: string }).code !== '42P01') throw err;
    return null;
  }
}

export const loadCategoryRows = () =>
  orNull(sql<CategoryRow[]>`SELECT slug, branch, name, strong, weak, enabled FROM categories ORDER BY position, slug`);

export const loadSearchRows = () =>
  orNull(sql<SearchRow[]>`SELECT id, branch, label, enabled FROM search_configs WHERE source = 'linkedin' ORDER BY id`);

export async function loadCategoryOptions(branch: Branch) {
  const rows = (await loadCategoryRows()) ?? [];
  return rows.filter((c) => c.branch === branch).map((c) => ({ value: c.slug, label: c.name }));
}
