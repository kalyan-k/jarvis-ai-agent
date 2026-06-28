import type { FastifyInstance } from 'fastify';
import {
  getAuthorizationUrl,
  exchangeCodeForTokens,
  revokeTokens,
} from '../services/google/oauth.service.js';
import { userRepository } from '../repositories/user.repository.js';

export async function authRoutes(fastify: FastifyInstance) {
  // GET /api/auth/google — Initiate OAuth flow
  fastify.get('/api/auth/google', async (_, reply) => {
    const url = getAuthorizationUrl();
    return reply.redirect(url);
  });

  // GET /api/auth/google/callback — OAuth callback
  fastify.get<{ Querystring: { code?: string; error?: string } }>(
    '/api/auth/google/callback',
    async (request, reply) => {
      const { code, error } = request.query;

      if (error || !code) {
        return reply.redirect(
          `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/auth/error?message=${encodeURIComponent(error ?? 'No code received')}`,
        );
      }

      try {
        const { user, tokens } = await exchangeCodeForTokens(code);

        // Sign JWT
        const jwtToken = fastify.jwt.sign(
          { userId: user.id, email: user.email },
          { expiresIn: '1h' },
        );

        const refreshToken = fastify.jwt.sign(
          { userId: user.id, email: user.email, type: 'refresh' },
          { expiresIn: '30d' },
        );

        const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';
        return reply.redirect(
          `${frontendUrl}/auth/callback?token=${jwtToken}&refresh=${refreshToken}&userId=${user.id}`,
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Authentication failed';
        console.error('OAuth callback error:', err);
        return reply.redirect(
          `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/auth/error?message=${encodeURIComponent(msg)}`,
        );
      }
    },
  );

  // POST /api/auth/refresh — Refresh access token
  fastify.post('/api/auth/refresh', async (request, reply) => {
    const { refreshToken } = request.body as { refreshToken?: string };
    if (!refreshToken) {
      return reply.status(401).send({ success: false, error: 'No refresh token provided' });
    }

    try {
      const payload = fastify.jwt.verify<{ userId: string; email: string; type?: string }>(refreshToken);
      if (payload.type !== 'refresh') {
        return reply.status(401).send({ success: false, error: 'Invalid token type' });
      }

      const user = userRepository.findById(payload.userId);
      if (!user) {
        return reply.status(401).send({ success: false, error: 'User not found' });
      }

      const newToken = fastify.jwt.sign(
        { userId: user.id, email: user.email },
        { expiresIn: '1h' },
      );

      return { success: true, data: { accessToken: newToken } };
    } catch {
      return reply.status(401).send({ success: false, error: 'Invalid refresh token' });
    }
  });

  // GET /api/auth/me — Get current user
  fastify.get(
    '/api/auth/me',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      const user = userRepository.findById(userId);
      if (!user) return reply.status(404).send({ success: false, error: 'User not found' });
      return { success: true, data: user };
    },
  );

  // POST /api/auth/logout — Revoke tokens
  fastify.post(
    '/api/auth/logout',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const { userId } = request.user as { userId: string };
      revokeTokens(userId);
      return { success: true, message: 'Logged out successfully' };
    },
  );
}
