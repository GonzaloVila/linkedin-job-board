/** What the run history says about the bot's health. No database here. */
export const SOURCES = {
  linkedin: 'LinkedIn',
  remoteok: 'Remote OK',
  getonboard: 'Get on Board',
  portales: 'Webs de empresas',
} as const;

export type Source = keyof typeof SOURCES;

export const isSource = (value: string): value is Source => Object.hasOwn(SOURCES, value);

export type SourceEntry = {
  source: string;
  fetched: number;
  accepted: number;
  failed: number;
  attempted: number;
  down: boolean;
};

export type Run = { id: number; started_at: Date; new_jobs: number; reports: SourceEntry[] };

/** One bad run is normal (a rate limit); this many in a row is not. */
const FAILURES_IN_A_ROW = 3;
/** The bot runs every 4 hours and GitHub often starts it late. */
const SILENCE_HOURS = 12;

/** Warnings for the dashboard. `runs` come newest first. */
export function healthWarnings(runs: Run[], now: number, off: ReadonlySet<string> = new Set()): string[] {
  const latest = runs[0];
  if (!latest) return [];
  const warnings: string[] = [];

  const hours = Math.floor((now - latest.started_at.getTime()) / 3_600_000);
  if (hours >= SILENCE_HOURS) {
    warnings.push(`El bot no registra una corrida hace ${hours} horas. Revisá GitHub Actions.`);
  }

  for (const [source, label] of Object.entries(SOURCES)) {
    if (off.has(source)) continue;
    const recent = runs
      .map((run) => run.reports.find((r) => r.source === source))
      .filter((r) => r !== undefined)
      .slice(0, FAILURES_IN_A_ROW);
    if (recent.length === FAILURES_IN_A_ROW && recent.every((r) => r.down)) {
      warnings.push(`${label} viene fallando en las últimas ${FAILURES_IN_A_ROW} corridas.`);
    }
  }
  return warnings;
}
