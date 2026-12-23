import { sql } from './db';

export type BranchFilter = 'it' | 'general' | 'none';

export type BranchCounts = Record<BranchFilter, number>;

/**
 * Pending jobs per branch, or null while the database has no classification
 * yet, in which case the dashboard behaves as it did before the split.
 */
export async function getBranchCounts(): Promise<BranchCounts | null> {
  const [column] = await sql`
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'jobs_seen' AND column_name = 'branch'
  `;
  if (!column) return null;

  const [row] = await sql<{ classified: string; it: string; general: string; none: string }[]>`
    SELECT
      COUNT(*) FILTER (WHERE branch IS NOT NULL) AS classified,
      COUNT(*) FILTER (WHERE branch = 'IT' AND status IN ('new', 'reviewed', 'interested')) AS it,
      COUNT(*) FILTER (WHERE branch = 'GENERAL' AND status IN ('new', 'reviewed', 'interested')) AS general,
      COUNT(*) FILTER (WHERE branch IS NULL AND status IN ('new', 'reviewed', 'interested')) AS none
    FROM jobs_seen
  `;
  if (!row || Number(row.classified) === 0) return null;

  return { it: Number(row.it), general: Number(row.general), none: Number(row.none) };
}

export function parseBranch(value: string): BranchFilter {
  return value === 'general' || value === 'none' ? value : 'it';
}

export function branchWhere(branch: BranchFilter) {
  if (branch === 'none') return sql`branch IS NULL`;
  return sql`branch = ${branch === 'it' ? 'IT' : 'GENERAL'}`;
}
