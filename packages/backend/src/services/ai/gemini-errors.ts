/** Map raw Gemini SDK / API errors to actionable user-facing messages. */
export function formatGeminiError(error: unknown): string {
  const raw = error instanceof Error ? error.message : 'Agent error';

  if (
    raw.includes('prepayment credits are depleted') ||
    (raw.includes('429') && raw.includes('billing'))
  ) {
    return (
      'Gemini API credits are depleted for this project. ' +
      'Open Google AI Studio (https://aistudio.google.com/), select your project, ' +
      'then add prepayment credits or enable billing under Plans & Billing. ' +
      'After that, restart the backend and try again.'
    );
  }

  if (raw.includes('429') || raw.includes('Too Many Requests')) {
    return 'Gemini API rate limit reached. Wait a minute and try again.';
  }

  if (raw.includes('404') && raw.includes('models/')) {
    return (
      'The configured Gemini model is not available. ' +
      'Set GEMINI_MODEL in packages/backend/.env (e.g. gemini-2.5-flash).'
    );
  }

  if (raw.includes('API key not valid') || raw.includes('API_KEY_INVALID')) {
    return 'Invalid Gemini API key. Update GEMINI_API_KEY in packages/backend/.env.';
  }

  return raw;
}
