/** The candidate profile: its fields and how it is written for the model. */
export const PROFILE_FIELDS = {
  cv_it: { label: 'CV para puestos de IT', rows: 14, max: 6000 },
  cv_general: { label: 'CV para puestos generales', rows: 14, max: 6000 },
  skills: { label: 'Habilidades que no están en el CV', rows: 3, max: 800 },
  english: { label: 'Nivel de inglés', rows: 1, max: 100 },
  location: { label: 'Dónde vivís y hasta dónde podés viajar', rows: 1, max: 200 },
  availability: { label: 'Disponibilidad horaria', rows: 1, max: 200 },
  preferences: { label: 'Qué buscás y qué no', rows: 3, max: 800 },
} as const;

export type ProfileField = keyof typeof PROFILE_FIELDS;
export type Profile = Record<ProfileField, string>;

export const PROFILE_KEYS = Object.keys(PROFILE_FIELDS) as ProfileField[];

/** Saved values win; a CV left empty falls back to the one from the server. */
export function mergeProfile(saved: Partial<Record<string, unknown>>, cvIt: string, cvGeneral: string): Profile {
  const profile = Object.fromEntries(
    PROFILE_KEYS.map((key) => [key, typeof saved[key] === 'string' ? (saved[key] as string).trim() : '']),
  ) as Profile;
  profile.cv_it ||= cvIt;
  profile.cv_general ||= cvGeneral || profile.cv_it;
  return profile;
}

export function profileText(profile: Profile, branch?: string | null): string {
  const cv = branch === 'GENERAL' ? profile.cv_general : profile.cv_it;
  const extra = (['skills', 'english', 'location', 'availability', 'preferences'] as const)
    .filter((key) => profile[key])
    .map((key) => `${PROFILE_FIELDS[key].label}: ${profile[key]}`);
  return extra.length
    ? `${cv}\n\nDATOS ADICIONALES DEL CANDIDATO (valen más que el CV si se contradicen)\n${extra.join('\n')}`
    : cv;
}
