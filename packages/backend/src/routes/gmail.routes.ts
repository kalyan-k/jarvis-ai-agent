import type { FastifyInstance } from 'fastify';
import { gmailService } from '../services/google/gmail.service.js';

export async function gmailRoutes(fastify: FastifyInstance) {
  fastify.get('/api/gmail/unread', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await gmailService.getUnreadEmails(userId);
    return { success: true, data };
  });

  fastify.get<{ Querystring: { q: string; max?: string } }>(
    '/api/gmail/search',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const { q, max } = request.query;
      const data = await gmailService.searchEmails(userId, q, max ? parseInt(max) : 10);
      return { success: true, data };
    },
  );

  fastify.get<{ Params: { threadId: string } }>(
    '/api/gmail/thread/:threadId',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const data = await gmailService.getThread(userId, request.params.threadId);
      return { success: true, data };
    },
  );

  fastify.post<{ Body: { to: string; subject: string; body: string } }>(
    '/api/gmail/send',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const id = await gmailService.sendEmail(userId, request.body);
      return { success: true, data: { messageId: id } };
    },
  );

  fastify.post<{ Body: { threadId: string; body: string } }>(
    '/api/gmail/draft',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const id = await gmailService.draftReply(userId, request.body.threadId, request.body.body);
      return { success: true, data: { draftId: id } };
    },
  );

  fastify.patch<{ Params: { id: string }; Body: { action: 'read' | 'archive' } }>(
    '/api/gmail/messages/:id',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const { action } = request.body;
      if (action === 'read') await gmailService.markAsRead(userId, request.params.id);
      if (action === 'archive') await gmailService.archiveEmail(userId, request.params.id);
      return { success: true };
    },
  );

  fastify.get('/api/gmail/count', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await gmailService.getEmailCount(userId);
    return { success: true, data };
  });
}
