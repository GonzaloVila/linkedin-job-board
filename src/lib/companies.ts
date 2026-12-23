export const COMPANY_STATUS = {
  pendiente: 'Pendiente de investigar',
  investigada: 'Investigada',
  fuente_encontrada: 'Fuente encontrada',
  monitoreando: 'Monitoreando',
  error: 'Error de fuente',
  inactiva: 'Inactiva',
} as const;

export type CompanyStatus = keyof typeof COMPANY_STATUS;

export function isCompanyStatus(value: string): value is CompanyStatus {
  return Object.hasOwn(COMPANY_STATUS, value);
}

/** Same rule as linkedin-bot, so both agree on which names are repeated. */
export function nameKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

/** null for an empty field; an error for anything that is not a web link. */
export function parseWebLink(value: string): { url: string | null } | { error: string } {
  const text = value.trim();
  if (!text) return { url: null };
  try {
    const { protocol } = new URL(text);
    // The address ends up in an href on the dashboard.
    if (protocol === 'https:' || protocol === 'http:') return { url: text };
  } catch {
    // falls through to the message below
  }
  return { error: 'Pegá el link completo, empezando con https://' };
}
