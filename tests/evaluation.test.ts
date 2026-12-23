import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAnalysis, scoreAnalysis } from '../src/lib/evaluation';
import { mergeProfile, profileText } from '../src/lib/profileText';

const req = (text: string, met: string, kind = 'obligatorio') => ({ text, met, kind });

test('mandatory requirements weigh more, and unknown is not a no', () => {
  const a = normalizeAnalysis({ requirements: [req('SQL', 'si'), req('Java', 'no'), req('Docker', 'sin_datos', 'deseable')] });
  assert.deepEqual(scoreAnalysis(a), {
    score: 49, // (3 + 0 + 0.4) / 7
    reasoning: 'Cumplís 1 de 2 obligatorios; 1 sin datos en tu perfil.',
  });
});

test('a requirement met in part counts half', () => {
  const a = normalizeAnalysis({ requirements: [req('Java y C#', 'parcial'), req('SQL', 'si')] });
  assert.deepEqual(scoreAnalysis(a), { score: 75, reasoning: 'Cumplís 1 de 2 obligatorios (y 1 en parte).' });
});

test('senior roles and long experience cap the score', () => {
  const requirements = [req('SQL', 'si')];
  assert.equal(scoreAnalysis(normalizeAnalysis({ requirements, seniority: 'senior' })).score, 25);
  assert.equal(scoreAnalysis(normalizeAnalysis({ requirements, experience_years_min: 5 })).score, 40);
});

test('no requirements means no score, and bad model output is cleaned', () => {
  assert.equal(scoreAnalysis(normalizeAnalysis({})).score, null);
  const a = normalizeAnalysis({ requirements: [{ text: 'SQL', met: 'quizás' }, null, { met: 'si' }], seniority: 'x' });
  assert.deepEqual(a.requirements, [{ text: 'SQL', kind: 'obligatorio', met: 'sin_datos' }]);
  assert.equal(a.seniority, 'unknown');
});

test('each radar uses its own CV plus the extra data', () => {
  const profile = mergeProfile({ english: ' B1 ' }, 'cv it', 'cv general');
  assert.match(profileText(profile, 'GENERAL'), /^cv general[\s\S]*Nivel de inglés: B1$/);
  assert.match(profileText(profile, 'IT'), /^cv it/);
  assert.equal(mergeProfile({ cv_it: 'mío' }, 'cv it', '').cv_general, 'mío');
});
