import type { FastifyInstance } from 'fastify';
import { calendarService } from '../services/google/calendar.service.js';

export async function calendarRoutes(fastify: FastifyInstance) {
  fastify.get('/api/calendar/today', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await calendarService.listTodaysEvents(userId);
    return { success: true, data };
  });

  fastify.get<{ Querystring: { start?: string; end?: string; max?: string } }>(
    '/api/calendar/events',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const { start, end, max } = request.query;
      const data = await calendarService.listEvents(userId, start, end, max ? parseInt(max) : 10);
      return { success: true, data };
    },
  );

  fastify.get<{ Querystring: { date: string; duration?: string } }>(
    '/api/calendar/free-slots',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const { date, duration } = request.query;
      const data = await calendarService.findFreeSlots(
        userId,
        date,
        duration ? parseInt(duration) : 60,
      );
      return { success: true, data };
    },
  );

  fastify.post<{
    Body: {
      title: string;
      description?: string;
      startTime: string;
      endTime: string;
      location?: string;
      attendees?: string[];
      addMeetLink?: boolean;
    };
  }>('/api/calendar/events', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await calendarService.createEvent(userId, request.body);
    return { success: true, data };
  });

  fastify.delete<{ Params: { id: string } }>(
    '/api/calendar/events/:id',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      await calendarService.deleteEvent(userId, request.params.id);
      return { success: true, message: 'Event deleted' };
    },
  );

  fastify.patch<{
    Params: { id: string };
    Body: { title?: string; startTime?: string; endTime?: string; description?: string };
  }>('/api/calendar/events/:id', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await calendarService.updateEvent(userId, request.params.id, request.body);
    return { success: true, data };
  });
}
