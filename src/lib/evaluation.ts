/**
 * Turns what the model read in a posting into a score. The arithmetic lives
 * here, not in the model, so the number can be explained and stays put.
 */
import type { JobAnalysis, Requirement } from './db';

const MET_VALUE = { si: 1, parcial: 0.5, sin_datos: 0.4, no: 0 } as const;
const WEIGHT = { obligatorio: 3, deseable: 1 } as const;

type Raw = Record<string, unknown>;

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function texts(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((v): v is string => typeof v === 'string' && v.trim() !== ''))]
    : [];
}

/** The model doesn't always respect the schema, so nothing is taken on trust. */
export function normalizeAnalysis(raw: Raw): JobAnalysis {
  const requirements: Requirement[] = (Array.isArray(raw.requirements) ? raw.requirements : [])
    .filter((r): r is Raw => typeof r === 'object' && r !== null && typeof (r as Raw).text === 'string')
    .map((r) => ({
      text: (r.text as string).trim(),
      kind: pick(r.kind, ['obligatorio', 'deseable'], 'obligatorio'),
      met: pick(r.met, ['si', 'parcial', 'no', 'sin_datos'], 'sin_datos'),
    }))
    .filter((r, i, all) => r.text && all.findIndex((o) => o.text === r.text) === i);
  const years = Number(raw.experience_years_min);
  const ofKind = (kind: Requirement['kind']) => requirements.filter((r) => r.kind === kind).map((r) => r.text);

  return {
    requirements,
    apply_reasons: texts(raw.apply_reasons),
    discard_reasons: texts(raw.discard_reasons),
    experience_years_min: Number.isFinite(years) && years > 0 ? years : null,
    seniority: pick(raw.seniority, ['junior', 'ssr', 'senior', 'lead', 'unknown'], 'unknown'),
    modality: pick(raw.modality, ['remote', 'hybrid', 'onsite', 'unknown'], 'unknown'),
    language_required: pick(raw.language_required, ['es', 'en', 'both', 'unknown'], 'unknown'),
    salary_mentioned: typeof raw.salary_mentioned === 'string' && raw.salary_mentioned ? raw.salary_mentioned : null,
    location: null,
    // The cover letter and the screening answers read these.
    required_skills: ofKind('obligatorio'),
    nice_to_have: ofKind('deseable'),
    stack: [],
    red_flags: [],
  };
}

/** A null score means there is not enough information, which is not a zero. */
export function scoreAnalysis(a: JobAnalysis): { score: number | null; reasoning: string } {
  const requirements = a.requirements ?? [];
  if (requirements.length === 0) {
    return { score: null, reasoning: 'Información insuficiente: el aviso no detalla requisitos.' };
  }

  let points = 0;
  let total = 0;
  for (const r of requirements) {
    points += WEIGHT[r.kind] * MET_VALUE[r.met];
    total += WEIGHT[r.kind];
  }
  let score = Math.round((100 * points) / total);
  const notes: string[] = [];

  if (a.seniority === 'senior' || a.seniority === 'lead') {
    score = Math.min(score, 25);
    notes.push('pide un perfil senior');
  } else if (a.seniority === 'ssr') {
    score = Math.round(score * 0.8);
    notes.push('pide semi-senior');
  }
  if ((a.experience_years_min ?? 0) >= 3) {
    score = Math.min(score, 40);
    notes.push(`pide ${a.experience_years_min} años de experiencia`);
  }

  const must = requirements.filter((r) => r.kind === 'obligatorio');
  const partial = must.filter((r) => r.met === 'parcial').length;
  const unknown = requirements.filter((r) => r.met === 'sin_datos').length;
  const parts = [
    must.length ? `Cumplís ${must.filter((r) => r.met === 'si').length} de ${must.length} obligatorios${partial ? ` (y ${partial} en parte)` : ''}` : 'Sin requisitos obligatorios',
    unknown ? `${unknown} sin datos en tu perfil` : null,
    ...notes,
  ];
  return { score, reasoning: `${parts.filter(Boolean).join('; ')}.` };
}
