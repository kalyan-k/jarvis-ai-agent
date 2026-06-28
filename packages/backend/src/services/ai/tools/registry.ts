import type { FunctionDeclaration } from '@google/generative-ai';
import { gmailService } from '../../google/gmail.service.js';
import { calendarService } from '../../google/calendar.service.js';
import { sheetsService } from '../../google/sheets.service.js';
import { driveService } from '../../google/drive.service.js';
import { memoryRepository } from '../../../repositories/memory.repository.js';
import { TOOL_NAMES } from '../../../config/constants.js';
import type { ToolCall, ToolResult } from '../../../types/index.js';

// ============================================================
// TOOL DECLARATIONS (Gemini Function Calling Format)
// ============================================================

export const toolDeclarations: FunctionDeclaration[] = [
  {
    name: TOOL_NAMES.GMAIL_READ,
    description: 'Read unread emails from Gmail inbox. Returns list of recent unread messages.',
    parameters: {
      type: 'object' as const,
      properties: {
        maxResults: { type: 'number' as const, description: 'Maximum number of emails to fetch (default: 10)' },
      },
    },
  },
  {
    name: TOOL_NAMES.GMAIL_SEARCH,
    description: 'Search Gmail with a query string (supports Gmail search operators like from:, subject:, has:attachment).',
    parameters: {
      type: 'object' as const,
      properties: {
        query: { type: 'string' as const, description: 'Gmail search query string' },
        maxResults: { type: 'number' as const, description: 'Maximum results (default: 10)' },
      },
      required: ['query'],
    },
  },
  {
    name: TOOL_NAMES.GMAIL_SEND,
    description: 'Send an email via Gmail.',
    parameters: {
      type: 'object' as const,
      properties: {
        to: { type: 'string' as const, description: 'Recipient email address' },
        subject: { type: 'string' as const, description: 'Email subject line' },
        body: { type: 'string' as const, description: 'Email body content' },
      },
      required: ['to', 'subject', 'body'],
    },
  },
  {
    name: TOOL_NAMES.GMAIL_DRAFT,
    description: 'Draft a reply to an email thread (does not send — creates a draft).',
    parameters: {
      type: 'object' as const,
      properties: {
        threadId: { type: 'string' as const, description: 'Gmail thread ID to reply to' },
        body: { type: 'string' as const, description: 'Reply body text' },
      },
      required: ['threadId', 'body'],
    },
  },
  {
    name: TOOL_NAMES.GMAIL_SUMMARIZE,
    description: 'Get all messages in a Gmail thread for summarization.',
    parameters: {
      type: 'object' as const,
      properties: {
        threadId: { type: 'string' as const, description: 'Gmail thread ID to summarize' },
      },
      required: ['threadId'],
    },
  },
  {
    name: TOOL_NAMES.CALENDAR_LIST,
    description: 'List calendar events for a date range.',
    parameters: {
      type: 'object' as const,
      properties: {
        startDate: { type: 'string' as const, description: 'Start date in ISO format (default: today)' },
        endDate: { type: 'string' as const, description: 'End date in ISO format (default: 7 days from now)' },
        maxResults: { type: 'number' as const, description: 'Maximum events to return' },
      },
    },
  },
  {
    name: TOOL_NAMES.CALENDAR_CREATE,
    description: 'Create a new calendar event.',
    parameters: {
      type: 'object' as const,
      properties: {
        title: { type: 'string' as const, description: 'Event title' },
        description: { type: 'string' as const, description: 'Event description' },
        startTime: { type: 'string' as const, description: 'Start time in ISO format' },
        endTime: { type: 'string' as const, description: 'End time in ISO format' },
        location: { type: 'string' as const, description: 'Event location' },
        attendees: { type: 'array' as const, items: { type: 'string' as const }, description: 'List of attendee email addresses' },
        addMeetLink: { type: 'boolean' as const, description: 'Add Google Meet video call link' },
      },
      required: ['title', 'startTime', 'endTime'],
    },
  },
  {
    name: TOOL_NAMES.CALENDAR_FREE_SLOTS,
    description: 'Find free time slots in the calendar on a specific date.',
    parameters: {
      type: 'object' as const,
      properties: {
        date: { type: 'string' as const, description: 'Date to check in ISO format (YYYY-MM-DD)' },
        durationMinutes: { type: 'number' as const, description: 'Minimum slot duration in minutes (default: 60)' },
      },
      required: ['date'],
    },
  },
  {
    name: TOOL_NAMES.CALENDAR_DELETE,
    description: 'Delete a calendar event.',
    parameters: {
      type: 'object' as const,
      properties: {
        eventId: { type: 'string' as const, description: 'Calendar event ID to delete' },
      },
      required: ['eventId'],
    },
  },
  {
    name: TOOL_NAMES.SHEETS_READ,
    description: 'Read data from a Google Sheet.',
    parameters: {
      type: 'object' as const,
      properties: {
        range: { type: 'string' as const, description: 'Optional cell range (e.g., "A1:D10"). Reads all if omitted.' },
      },
    },
  },
  {
    name: TOOL_NAMES.SHEETS_WRITE,
    description: 'Update a cell in the Google Sheet.',
    parameters: {
      type: 'object' as const,
      properties: {
        cell: { type: 'string' as const, description: 'Cell reference (e.g., "A1", "B5")' },
        value: { type: 'string' as const, description: 'Value to write' },
      },
      required: ['cell', 'value'],
    },
  },
  {
    name: TOOL_NAMES.SHEETS_APPEND,
    description: 'Append a new row to the Google Sheet.',
    parameters: {
      type: 'object' as const,
      properties: {
        values: { type: 'array' as const, items: { type: 'string' as const }, description: 'Row values to append' },
      },
      required: ['values'],
    },
  },
  {
    name: TOOL_NAMES.DRIVE_SEARCH,
    description: 'Search for files in Google Drive by name or keyword.',
    parameters: {
      type: 'object' as const,
      properties: {
        query: { type: 'string' as const, description: 'Search query for file names' },
        maxResults: { type: 'number' as const, description: 'Maximum results to return' },
      },
      required: ['query'],
    },
  },
  {
    name: TOOL_NAMES.DRIVE_LIST,
    description: 'List recent files in Google Drive.',
    parameters: {
      type: 'object' as const,
      properties: {
        maxResults: { type: 'number' as const, description: 'Maximum files to list' },
      },
    },
  },
  {
    name: TOOL_NAMES.MEMORY_SAVE,
    description: 'Save a piece of information to user memory for future reference.',
    parameters: {
      type: 'object' as const,
      properties: {
        key: { type: 'string' as const, description: 'Memory key/label' },
        value: { type: 'string' as const, description: 'Value to remember' },
        category: { type: 'string' as const, description: 'Category: preference, note, contact, or context' },
      },
      required: ['key', 'value'],
    },
  },
  {
    name: TOOL_NAMES.MEMORY_RECALL,
    description: 'Search user memory for stored information.',
    parameters: {
      type: 'object' as const,
      properties: {
        query: { type: 'string' as const, description: 'Search term to find in memory' },
      },
      required: ['query'],
    },
  },
  {
    name: TOOL_NAMES.WEATHER_GET,
    description: 'Get current weather information.',
    parameters: {
      type: 'object' as const,
      properties: {},
    },
  },
];

// ============================================================
// TOOL EXECUTOR
// ============================================================

export async function executeTool(
  toolCall: ToolCall,
  userId: string,
): Promise<ToolResult> {
  const { id, name, arguments: args } = toolCall;

  try {
    let result: unknown;

    switch (name) {
      case TOOL_NAMES.GMAIL_READ:
        result = await gmailService.getUnreadEmails(userId, (args.maxResults as number) ?? 10);
        break;

      case TOOL_NAMES.GMAIL_SEARCH:
        result = await gmailService.searchEmails(userId, args.query as string, (args.maxResults as number) ?? 10);
        break;

      case TOOL_NAMES.GMAIL_SEND:
        result = await gmailService.sendEmail(userId, {
          to: args.to as string,
          subject: args.subject as string,
          body: args.body as string,
        });
        break;

      case TOOL_NAMES.GMAIL_DRAFT:
        result = await gmailService.draftReply(userId, args.threadId as string, args.body as string);
        break;

      case TOOL_NAMES.GMAIL_SUMMARIZE:
        result = await gmailService.getThread(userId, args.threadId as string);
        break;

      case TOOL_NAMES.CALENDAR_LIST:
        result = await calendarService.listEvents(
          userId,
          args.startDate as string | undefined,
          args.endDate as string | undefined,
          (args.maxResults as number) ?? 10,
        );
        break;

      case TOOL_NAMES.CALENDAR_CREATE:
        result = await calendarService.createEvent(userId, {
          title: args.title as string,
          description: args.description as string | undefined,
          startTime: args.startTime as string,
          endTime: args.endTime as string,
          location: args.location as string | undefined,
          attendees: args.attendees as string[] | undefined,
          addMeetLink: args.addMeetLink as boolean | undefined,
        });
        break;

      case TOOL_NAMES.CALENDAR_FREE_SLOTS:
        result = await calendarService.findFreeSlots(
          userId,
          args.date as string,
          (args.durationMinutes as number) ?? 60,
        );
        break;

      case TOOL_NAMES.CALENDAR_DELETE:
        await calendarService.deleteEvent(userId, args.eventId as string);
        result = { success: true, message: 'Event deleted successfully' };
        break;

      case TOOL_NAMES.SHEETS_READ:
        result = await sheetsService.readSheet(userId, undefined, undefined, args.range as string | undefined);
        break;

      case TOOL_NAMES.SHEETS_WRITE:
        await sheetsService.updateCell(userId, args.cell as string, args.value as string);
        result = { success: true };
        break;

      case TOOL_NAMES.SHEETS_APPEND:
        await sheetsService.appendRows(userId, [(args.values as string[])]);
        result = { success: true };
        break;

      case TOOL_NAMES.DRIVE_SEARCH:
        result = await driveService.searchFiles(userId, args.query as string, (args.maxResults as number) ?? 10);
        break;

      case TOOL_NAMES.DRIVE_LIST:
        result = await driveService.getRecentFiles(userId, (args.maxResults as number) ?? 10);
        break;

      case TOOL_NAMES.MEMORY_SAVE:
        result = memoryRepository.upsert({
          userId,
          key: args.key as string,
          value: args.value as string,
          category: (args.category as 'preference' | 'note' | 'contact' | 'context') ?? 'context',
        });
        break;

      case TOOL_NAMES.MEMORY_RECALL:
        result = memoryRepository.search(userId, args.query as string);
        break;

      case TOOL_NAMES.WEATHER_GET: {
        // Inline weather fetch
        const { env: envConfig } = await import('../../config/env.js');
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${envConfig.DEFAULT_LATITUDE}&longitude=${envConfig.DEFAULT_LONGITUDE}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=fahrenheit&wind_speed_unit=mph`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json() as {
          current: {
            temperature_2m: number;
            relative_humidity_2m: number;
            wind_speed_10m: number;
            weather_code: number;
          };
        };
        result = {
          city: envConfig.DEFAULT_CITY,
          temperature: Math.round(weatherData.current.temperature_2m),
          humidity: weatherData.current.relative_humidity_2m,
          windSpeed: Math.round(weatherData.current.wind_speed_10m),
          condition: getWeatherCondition(weatherData.current.weather_code),
        };
        break;
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return { toolCallId: id, name, result };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    return { toolCallId: id, name, result: null, error: errorMsg };
  }
}

function getWeatherCondition(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 9) return 'Foggy';
  if (code <= 19) return 'Drizzle';
  if (code <= 29) return 'Rain';
  if (code <= 39) return 'Snow';
  if (code <= 49) return 'Freezing fog';
  if (code <= 59) return 'Drizzle';
  if (code <= 69) return 'Rain';
  if (code <= 79) return 'Snow';
  if (code <= 84) return 'Rain showers';
  if (code <= 94) return 'Thunderstorm';
  return 'Severe thunderstorm';
}
