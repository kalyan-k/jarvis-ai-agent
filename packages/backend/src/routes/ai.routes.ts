import type { FastifyInstance } from 'fastify';
import { runAgentStream } from '../services/ai/agent.service.js';
import { conversationRepository } from '../repositories/conversation.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import type { StreamChunk } from '../types/index.js';

export async function aiRoutes(fastify: FastifyInstance) {
  // POST /api/ai/chat — Start or continue AI conversation (SSE streaming)
  fastify.post<{
    Body: { message: string; conversationId?: string };
  }>(
    '/api/ai/chat',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { message, conversationId } = request.body;

      if (!message?.trim()) {
        return reply.status(400).send({ success: false, error: 'Message is required' });
      }

      const user = userRepository.findById(userId);
      if (!user) return reply.status(404).send({ success: false, error: 'User not found' });

      // Get or create conversation
      let convId = conversationId;
      if (!convId) {
        const conv = conversationRepository.create(userId);
        convId = conv.id;
      }

      // Load history
      const history = conversationRepository.getMessages(convId, 20);

      // Set up SSE
      reply.raw.setHeader('Content-Type', 'text/event-stream');
      reply.raw.setHeader('Cache-Control', 'no-cache');
      reply.raw.setHeader('Connection', 'keep-alive');
      reply.raw.setHeader('X-Accel-Buffering', 'no');
      reply.raw.flushHeaders();

      // Send conversation ID first
      const sendSSE = (data: StreamChunk & { conversationId?: string }) => {
        reply.raw.write(`data: ${JSON.stringify(data)}\n\n`);
      };

      sendSSE({ type: 'text', content: '', conversationId: convId });

      try {
        const generator = runAgentStream({
          userId,
          userName: user.name.split(' ')[0],
          conversationId: convId,
          userMessage: message,
          history,
        });

        for await (const chunk of generator) {
          sendSSE(chunk);
          if (chunk.type === 'done' || chunk.type === 'error') break;
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Stream error';
        sendSSE({ type: 'error', error: msg });
      } finally {
        reply.raw.end();
      }
    },
  );

  // GET /api/ai/conversations — List all conversations
  fastify.get(
    '/api/ai/conversations',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const conversations = conversationRepository.findAllByUserId(userId);
      return { success: true, data: conversations };
    },
  );

  // GET /api/ai/conversations/:id/messages — Get messages for a conversation
  fastify.get<{ Params: { id: string } }>(
    '/api/ai/conversations/:id/messages',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { id } = request.params;

      const conv = conversationRepository.findById(id);
      if (!conv || conv.userId !== userId) {
        return reply.status(404).send({ success: false, error: 'Conversation not found' });
      }

      const messages = conversationRepository.getMessages(id);
      return { success: true, data: messages };
    },
  );

  // DELETE /api/ai/conversations/:id — Delete a conversation
  fastify.delete<{ Params: { id: string } }>(
    '/api/ai/conversations/:id',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const { id } = request.params;

      const conv = conversationRepository.findById(id);
      if (!conv || conv.userId !== userId) {
        return reply.status(404).send({ success: false, error: 'Conversation not found' });
      }

      conversationRepository.delete(id);
      return { success: true, message: 'Conversation deleted' };
    },
  );
}
