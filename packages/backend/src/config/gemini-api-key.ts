/**
 * Parse and validate GEMINI_API_KEY.
 * Gemini expects an API key from AI Studio (starts with AIza…), NOT OAuth tokens.
 */
export function parseGeminiApiKey(raw: string | undefined): string {
  const trimmed = raw?.trim().replace(/^["']|["']$/g, '') ?? '';

  if (!trimmed || trimmed === 'your-gemini-api-key') {
    throw new Error(
      'GEMINI_API_KEY is missing. Create one at https://aistudio.google.com/apikey ' +
        'and set it in packages/backend/.env',
    );
  }

  if (trimmed.startsWith('dev-placeholder-')) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your key to packages/backend/.env ' +
        '(get one at https://aistudio.google.com/apikey)',
    );
  }

  // OAuth access tokens (often pasted by mistake)
  if (trimmed.startsWith('ya29.') || trimmed.startsWith('ya29_')) {
    throw new Error(
      'GEMINI_API_KEY appears to be a Google OAuth access token. ' +
        'Use an API key from https://aistudio.google.com/apikey instead — ' +
        'not your Google login or OAuth client secret.',
    );
  }

  // Refresh tokens
  if (trimmed.startsWith('1//')) {
    throw new Error(
      'GEMINI_API_KEY appears to be a Google refresh token. ' +
        'Use an API key from https://aistudio.google.com/apikey instead.',
    );
  }

  // JWT (e.g. JARVIS session token pasted by mistake)
  if (trimmed.split('.').length === 3 && trimmed.length > 80) {
    throw new Error(
      'GEMINI_API_KEY appears to be a JWT/session token. ' +
        'Use an API key from https://aistudio.google.com/apikey (starts with AIza).',
    );
  }

  if (!trimmed.startsWith('AIza')) {
    console.warn(
      '[gemini] Warning: GEMINI_API_KEY does not start with "AIza". ' +
        'Valid keys come from https://aistudio.google.com/apikey',
    );
  }

  return trimmed;
}

export function formatGeminiAuthError(raw: string): string | null {
  if (
    raw.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED') ||
    (raw.includes('401') && raw.includes('invalid authentication credentials'))
  ) {
    return (
      'Invalid Gemini API credentials. GEMINI_API_KEY must be an API key from ' +
      'Google AI Studio (https://aistudio.google.com/apikey), starting with "AIza". ' +
      'Do not use a Google OAuth token, refresh token, or JARVIS login token.'
    );
  }

  if (raw.includes('API key not valid') || raw.includes('API_KEY_INVALID')) {
    return (
      'Invalid Gemini API key. Create a new key at https://aistudio.google.com/apikey ' +
      'and update GEMINI_API_KEY in packages/backend/.env, then restart the backend.'
    );
  }

  return null;
}
