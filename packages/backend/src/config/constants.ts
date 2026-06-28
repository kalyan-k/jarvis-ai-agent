export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/contacts.readonly',
];

/** @deprecated Use env.GEMINI_MODEL — kept for imports that predate env config */
export const GEMINI_MODEL = 'gemini-2.5-flash';
export const GEMINI_PRO_MODEL = 'gemini-2.5-pro';

export const MAX_CONVERSATION_HISTORY = 50;
export const MAX_EMAIL_FETCH = 20;
export const MAX_CALENDAR_EVENTS = 10;
export const MAX_DRIVE_FILES = 20;

export const AGENT_MAX_ITERATIONS = 10;
export const AGENT_TIMEOUT_MS = 60_000;

export const TOOL_NAMES = {
  GMAIL_READ: 'gmail_read_emails',
  GMAIL_SEARCH: 'gmail_search',
  GMAIL_SEND: 'gmail_send',
  GMAIL_DRAFT: 'gmail_draft_reply',
  GMAIL_SUMMARIZE: 'gmail_summarize_thread',
  CALENDAR_LIST: 'calendar_list_events',
  CALENDAR_CREATE: 'calendar_create_event',
  CALENDAR_FREE_SLOTS: 'calendar_find_free_slots',
  CALENDAR_DELETE: 'calendar_delete_event',
  SHEETS_READ: 'sheets_read',
  SHEETS_WRITE: 'sheets_write',
  SHEETS_APPEND: 'sheets_append',
  DRIVE_SEARCH: 'drive_search_files',
  DRIVE_LIST: 'drive_list_files',
  MEMORY_SAVE: 'memory_save',
  MEMORY_RECALL: 'memory_recall',
  WEATHER_GET: 'weather_get_current',
} as const;
