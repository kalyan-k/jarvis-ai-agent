// ============================================================
// CORE DOMAIN TYPES
// ============================================================

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  googleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TokenRecord {
  id: string;
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  scope: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// CONVERSATION & AI TYPES
// ============================================================

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export type MessageRole = 'user' | 'assistant' | 'system' | 'tool';

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface ToolResult {
  toolCallId: string;
  name: string;
  result: unknown;
  error?: string;
}

export interface AgentStep {
  type: 'thought' | 'action' | 'observation' | 'final';
  content: string;
  toolCall?: ToolCall;
  toolResult?: ToolResult;
  timestamp: string;
}

// ============================================================
// MEMORY TYPES
// ============================================================

export interface MemoryEntry {
  id: string;
  userId: string;
  key: string;
  value: string;
  category: 'preference' | 'note' | 'contact' | 'context';
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// GOOGLE GMAIL TYPES
// ============================================================

export interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  fromEmail: string;
  to: string;
  snippet: string;
  body: string;
  date: string;
  isUnread: boolean;
  labels: string[];
  attachments?: GmailAttachment[];
}

export interface GmailAttachment {
  filename: string;
  mimeType: string;
  size: number;
}

export interface GmailThread {
  id: string;
  subject: string;
  messages: GmailMessage[];
  summary?: string;
}

export interface SendEmailRequest {
  to: string;
  subject: string;
  body: string;
  isHtml?: boolean;
}

// ============================================================
// GOOGLE CALENDAR TYPES
// ============================================================

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  attendees?: CalendarAttendee[];
  meetLink?: string;
  calendarId: string;
  status: 'confirmed' | 'tentative' | 'cancelled';
  organizer?: string;
}

export interface CalendarAttendee {
  email: string;
  name?: string;
  responseStatus: 'accepted' | 'declined' | 'tentative' | 'needsAction';
}

export interface FreeSlot {
  startTime: string;
  endTime: string;
  duration: number; // minutes
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  location?: string;
  startTime: string;
  endTime: string;
  attendees?: string[];
  addMeetLink?: boolean;
}

// ============================================================
// GOOGLE SHEETS TYPES
// ============================================================

export interface SheetData {
  spreadsheetId: string;
  sheetName: string;
  values: string[][];
  headers?: string[];
  range: string;
}

export interface SheetRow {
  rowIndex: number;
  data: Record<string, string>;
}

// ============================================================
// GOOGLE DRIVE TYPES
// ============================================================

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: number;
  modifiedTime: string;
  createdTime: string;
  webViewLink?: string;
  iconLink?: string;
  parents?: string[];
  owners?: DriveOwner[];
  shared: boolean;
}

export interface DriveOwner {
  displayName: string;
  emailAddress: string;
}

// ============================================================
// DASHBOARD TYPES
// ============================================================

export interface DashboardData {
  user: User;
  todaysMeetings: CalendarEvent[];
  unreadEmails: GmailMessage[];
  priorityEmails: GmailMessage[];
  recentDriveFiles: DriveFile[];
  weather?: WeatherData;
  dailySummary?: string;
}

// ============================================================
// WEATHER TYPES
// ============================================================

export interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  high: number;
  low: number;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface StreamChunk {
  type: 'text' | 'tool_call' | 'tool_result' | 'agent_step' | 'error' | 'done';
  content?: string;
  toolCall?: ToolCall;
  toolResult?: ToolResult;
  agentStep?: AgentStep;
  error?: string;
}

// ============================================================
// AUTH TYPES
// ============================================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}
