/**
 * The CV used to score and write about a job. The general radar uses the
 * CV_GENERAL environment variable (kept out of this public repo) when set.
 */
export function getCV(branch?: string | null): string {
  const content = (branch === 'GENERAL' && process.env.CV_GENERAL) || process.env.CV_CONTENT;
  if (!content) throw new Error('CV no disponible. Asegurate de que src/lib/cv.md exista y hacé un redeploy.');
  return content;
}
