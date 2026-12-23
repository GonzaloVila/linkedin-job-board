export type ManualJob = {
  url: string;
  title: string;
  company: string;
  location: string | null;
  description: string | null;
  branch: 'IT' | 'GENERAL';
};

export function parseManualJob(form: FormData): { job: ManualJob } | { error: string } {
  const field = (name: string, max: number) => String(form.get(name) ?? '').trim().slice(0, max);

  const url = field('url', 2000);
  const title = field('title', 200);
  const company = field('company', 200);
  const branch = field('branch', 10);

  // Only web links: the address ends up in an href on the dashboard.
  let protocol = '';
  try {
    protocol = new URL(url).protocol;
  } catch {
    return { error: 'Pegá el link completo, empezando con https://' };
  }
  if (protocol !== 'https:' && protocol !== 'http:') return { error: 'El link tiene que ser http o https.' };
  if (!title || !company) return { error: 'Faltan el puesto o la empresa.' };
  if (branch !== 'IT' && branch !== 'GENERAL') return { error: 'Elegí IT o General.' };

  return {
    job: {
      url,
      title,
      company,
      branch,
      location: field('location', 200) || null,
      description: field('description', 20_000) || null,
    },
  };
}
