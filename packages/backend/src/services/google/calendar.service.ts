import { google } from 'googleapis';
import dayjs from 'dayjs';
import { getAuthenticatedClient } from './oauth.service.js';
import { MAX_CALENDAR_EVENTS } from '../../config/constants.js';
import type { CalendarEvent, FreeSlot, CreateEventRequest } from '../../types/index.js';

async function getCalendarClient(userId: string) {
  const auth = await getAuthenticatedClient(userId);
  return google.calendar({ version: 'v3', auth });
}

function mapEvent(event: {
  id?: string | null;
  summary?: string | null;
  description?: string | null;
  location?: string | null;
  start?: { dateTime?: string | null; date?: string | null } | null;
  end?: { dateTime?: string | null; date?: string | null } | null;
  attendees?: { email?: string | null; displayName?: string | null; responseStatus?: string | null }[] | null;
  hangoutLink?: string | null;
  status?: string | null;
  organizer?: { displayName?: string | null; email?: string | null } | null;
  calendarId?: string;
}): CalendarEvent {
  const isAllDay = !event.start?.dateTime;
  return {
    id: event.id ?? '',
    title: event.summary ?? '(No title)',
    description: event.description ?? undefined,
    location: event.location ?? undefined,
    startTime: event.start?.dateTime ?? event.start?.date ?? '',
    endTime: event.end?.dateTime ?? event.end?.date ?? '',
    isAllDay,
    attendees: event.attendees?.map((a) => ({
      email: a.email ?? '',
      name: a.displayName ?? undefined,
      responseStatus: (a.responseStatus ?? 'needsAction') as CalendarEvent['attendees'][0]['responseStatus'],
    })),
    meetLink: event.hangoutLink ?? undefined,
    calendarId: event.calendarId ?? 'primary',
    status: (event.status ?? 'confirmed') as CalendarEvent['status'],
    organizer: event.organizer?.displayName ?? event.organizer?.email ?? undefined,
  };
}

export const calendarService = {
  async listTodaysEvents(userId: string): Promise<CalendarEvent[]> {
    const calendar = await getCalendarClient(userId);
    const now = dayjs();
    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: now.startOf('day').toISOString(),
      timeMax: now.endOf('day').toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: MAX_CALENDAR_EVENTS,
    });
    return (response.data.items ?? []).map((e) => mapEvent(e));
  },

  async listEvents(
    userId: string,
    startDate?: string,
    endDate?: string,
    maxResults = MAX_CALENDAR_EVENTS,
  ): Promise<CalendarEvent[]> {
    const calendar = await getCalendarClient(userId);
    const timeMin = startDate ? new Date(startDate).toISOString() : new Date().toISOString();
    const timeMax = endDate
      ? new Date(endDate).toISOString()
      : dayjs().add(7, 'day').toISOString();

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
      maxResults,
    });
    return (response.data.items ?? []).map((e) => mapEvent(e));
  },

  async findFreeSlots(
    userId: string,
    date: string,
    durationMinutes = 60,
  ): Promise<FreeSlot[]> {
    const calendar = await getCalendarClient(userId);
    const targetDate = dayjs(date);
    const timeMin = targetDate.set('hour', 9).set('minute', 0).toISOString();
    const timeMax = targetDate.set('hour', 18).set('minute', 0).toISOString();

    const fbResponse = await calendar.freebusy.query({
      requestBody: {
        timeMin,
        timeMax,
        items: [{ id: 'primary' }],
      },
    });

    const busySlots = (fbResponse.data.calendars?.primary?.busy ?? []) as {
      start?: string | null;
      end?: string | null;
    }[];

    const freeSlots: FreeSlot[] = [];
    let cursor = dayjs(timeMin);
    const end = dayjs(timeMax);

    for (const busy of busySlots) {
      const busyStart = dayjs(busy.start);
      if (cursor.isBefore(busyStart)) {
        const slotDuration = busyStart.diff(cursor, 'minute');
        if (slotDuration >= durationMinutes) {
          freeSlots.push({
            startTime: cursor.toISOString(),
            endTime: busyStart.toISOString(),
            duration: slotDuration,
          });
        }
      }
      cursor = dayjs(busy.end);
    }

    if (cursor.isBefore(end)) {
      const slotDuration = end.diff(cursor, 'minute');
      if (slotDuration >= durationMinutes) {
        freeSlots.push({
          startTime: cursor.toISOString(),
          endTime: end.toISOString(),
          duration: slotDuration,
        });
      }
    }

    return freeSlots;
  },

  async createEvent(userId: string, data: CreateEventRequest): Promise<CalendarEvent> {
    const calendar = await getCalendarClient(userId);

    const requestBody: Record<string, unknown> = {
      summary: data.title,
      description: data.description,
      location: data.location,
      start: { dateTime: data.startTime, timeZone: 'America/New_York' },
      end: { dateTime: data.endTime, timeZone: 'America/New_York' },
      attendees: data.attendees?.map((email) => ({ email })),
    };

    if (data.addMeetLink) {
      requestBody.conferenceData = {
        createRequest: { requestId: `jarvis-${Date.now()}`, conferenceSolutionKey: { type: 'hangoutsMeet' } },
      };
    }

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody,
      conferenceDataVersion: data.addMeetLink ? 1 : 0,
      sendUpdates: 'all',
    });

    return mapEvent(response.data);
  },

  async deleteEvent(userId: string, eventId: string): Promise<void> {
    const calendar = await getCalendarClient(userId);
    await calendar.events.delete({ calendarId: 'primary', eventId, sendUpdates: 'all' });
  },

  async updateEvent(
    userId: string,
    eventId: string,
    updates: Partial<CreateEventRequest>,
  ): Promise<CalendarEvent> {
    const calendar = await getCalendarClient(userId);
    const existing = await calendar.events.get({ calendarId: 'primary', eventId });
    const response = await calendar.events.patch({
      calendarId: 'primary',
      eventId,
      requestBody: {
        summary: updates.title ?? existing.data.summary,
        description: updates.description ?? existing.data.description,
        start: updates.startTime
          ? { dateTime: updates.startTime }
          : existing.data.start,
        end: updates.endTime ? { dateTime: updates.endTime } : existing.data.end,
      },
    });
    return mapEvent(response.data);
  },
};
