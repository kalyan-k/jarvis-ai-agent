import type { FastifyInstance } from 'fastify';
import { sheetsService } from '../services/google/sheets.service.js';
import { driveService } from '../services/google/drive.service.js';
import { memoryRepository } from '../repositories/memory.repository.js';
import type { MemoryEntry } from '../types/index.js';

export async function sheetsRoutes(fastify: FastifyInstance) {
  fastify.get<{ Querystring: { range?: string; sheet?: string } }>(
    '/api/sheets/read',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const { range, sheet } = request.query;
      const data = await sheetsService.readSheet(userId, undefined, sheet, range);
      return { success: true, data };
    },
  );

  fastify.get('/api/sheets/rows', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await sheetsService.getAsRows(userId);
    return { success: true, data };
  });

  fastify.post<{ Body: { values: string[] } }>(
    '/api/sheets/append',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      await sheetsService.appendRows(userId, [request.body.values]);
      return { success: true };
    },
  );

  fastify.patch<{ Body: { cell: string; value: string } }>(
    '/api/sheets/cell',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      await sheetsService.updateCell(userId, request.body.cell, request.body.value);
      return { success: true };
    },
  );

  fastify.get('/api/sheets/names', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await sheetsService.getSheetNames(userId);
    return { success: true, data };
  });
}

export async function driveRoutes(fastify: FastifyInstance) {
  fastify.get<{ Querystring: { max?: string } }>(
    '/api/drive/files',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const data = await driveService.listFiles(userId, undefined, request.query.max ? parseInt(request.query.max) : 20);
      return { success: true, data };
    },
  );

  fastify.get<{ Querystring: { q: string; max?: string } }>(
    '/api/drive/search',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const data = await driveService.searchFiles(userId, request.query.q, request.query.max ? parseInt(request.query.max) : 20);
      return { success: true, data };
    },
  );

  fastify.get('/api/drive/recent', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = await driveService.getRecentFiles(userId);
    return { success: true, data };
  });

  fastify.get<{ Params: { id: string } }>(
    '/api/drive/files/:id',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const data = await driveService.getFileMetadata(userId, request.params.id);
      return { success: true, data };
    },
  );
}

export async function memoryRoutes(fastify: FastifyInstance) {
  fastify.get('/api/memory', { preHandler: [fastify.authenticate] }, async (request) => {
    const { userId } = request.user as { userId: string };
    const data = memoryRepository.findAll(userId);
    return { success: true, data };
  });

  fastify.post<{ Body: { key: string; value: string; category?: MemoryEntry['category']; pinned?: boolean } }>(
    '/api/memory',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      const { userId } = request.user as { userId: string };
      const data = memoryRepository.upsert({ userId, ...request.body });
      return { success: true, data };
    },
  );

  fastify.delete<{ Params: { id: string } }>(
    '/api/memory/:id',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      memoryRepository.delete(request.params.id);
      return { success: true };
    },
  );

  fastify.patch<{ Params: { id: string }; Body: { pinned: boolean } }>(
    '/api/memory/:id/pin',
    { preHandler: [fastify.authenticate] },
    async (request) => {
      if (request.body.pinned) {
        memoryRepository.pin(request.params.id);
      } else {
        memoryRepository.unpin(request.params.id);
      }
      return { success: true };
    },
  );
}
