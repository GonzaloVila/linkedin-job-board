import { sql } from './db';
import type { Run } from './runHealth';

/** Null until the database has these tables. */
export async function loadRuns(limit: number): Promise<{ runs: Run[]; off: Set<string> } | null> {
  try {
    const runs = await sql<Run[]>`
      SELECT id, started_at, new_jobs, reports FROM runs ORDER BY started_at DESC LIMIT ${limit}
    `;
    const off = await sql<{ source: string }[]>`SELECT source FROM source_settings WHERE NOT enabled`;
    return { runs: [...runs], off: new Set(off.map((r) => r.source)) };
  } catch (err) {
    // 42P01: undefined table.
    if ((err as { code?: string }).code !== '42P01') throw err;
    return null;
  }
}
