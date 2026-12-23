/** Validation of what the configuration page sends. No database here. */
export type Branch = 'IT' | 'GENERAL';

export const isBranch = (value: string): value is Branch => value === 'IT' || value === 'GENERAL';

/** "Java, spring boot, java" -> ['java', 'spring boot']. Empty terms never get through. */
export function parseTerms(text: string): string[] {
  const terms = text
    .split(/[,\n]/)
    .map((t) => t.replace(/\s+/g, ' ').trim().toLowerCase())
    .filter((t) => t.length > 0 && t.length <= 60);
  return [...new Set(terms)].slice(0, 100);
}

/** Argentina's LinkedIn place id, the same one the bot's own searches use. */
const ARGENTINA_GEO_ID = '100446943';

export function buildSearch(branch: string, keywordText: string, locationText: string, remote: boolean) {
  const keyword = keywordText.replace(/\s+/g, ' ').trim().slice(0, 80);
  const location = locationText.replace(/\s+/g, ' ').trim().slice(0, 100);
  if (!isBranch(branch)) return { error: 'Radar inválido.' } as const;
  if (!keyword || !location) return { error: 'Faltan la palabra a buscar o el lugar.' } as const;
  return {
    branch,
    keyword,
    location,
    remote,
    geoId: location.toLowerCase() === 'argentina' ? ARGENTINA_GEO_ID : null,
    label: `${keyword} @ ${location}${remote ? ' Remote' : ''}`,
    // On-site work in Concordia: the bot looks further back and checks the city.
    local: !remote && /concordia/i.test(location),
  };
}
