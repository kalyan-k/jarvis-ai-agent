import Fastify, { type FastifyRequest, type FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { env } from './config/env.js';
import { getDatabase, closeDatabase } from './db/database.js';

// Routes
import { authRoutes } from './routes/auth.routes.js';
import { aiRoutes } from './routes/ai.routes.js';
import { gmailRoutes } from './routes/gmail.routes.js';
import { calendarRoutes } from './routes/calendar.routes.js';
import { sheetsRoutes, driveRoutes, memoryRoutes } from './routes/sheets.routes.js';
import { dashboardRoutes } from './routes/dashboard.routes.js';

// ============================================================
// EXTEND FASTIFY TYPES
// ============================================================
declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { userId: string; email: string };
    user: { userId: string; email: string };
  }
}

async function bootstrap() {
  console.log('🚀 Bootstrapping JARVIS server...');
  console.log(`✓ Gemini API key loaded (${env.GEMINI_API_KEY.slice(0, 8)}…)`);

  const fastify = Fastify({
    logger: {
      level: env.NODE_ENV === 'development' ? 'info' : 'warn',
      transport: env.NODE_ENV === 'development'
        ? { target: 'pino-pretty', options: { colorize: true } }
        : undefined,
    },
    trustProxy: true,
  });

  // ============================================================
  // PLUGINS
  // ============================================================

  // CORS
  await fastify.register(cors, {
    origin: [env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // JWT
  await fastify.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: env.JWT_EXPIRES_IN },
  });

  // Rate Limiting
  await fastify.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW_MS,
  });

  // ============================================================
  // AUTH DECORATOR
  // ============================================================
  fastify.decorate('authenticate', async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ success: false, error: 'Unauthorized' });
    }
  });

  // ============================================================
  // GLOBAL ERROR HANDLER
  // ============================================================
  fastify.setErrorHandler(async (error, request, reply) => {
    fastify.log.error(error);
    const statusCode = error.statusCode ?? 500;
    return reply.status(statusCode).send({
      success: false,
      error: env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message,
      ...(env.NODE_ENV === 'development' && { stack: error.stack }),
    });
  });

  // ============================================================
  // HEALTH CHECK
  // ============================================================
  fastify.get('/api/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }));

  // ============================================================
  // REGISTER ROUTES
  // ============================================================
  await fastify.register(authRoutes);
  await fastify.register(aiRoutes);
  await fastify.register(gmailRoutes);
  await fastify.register(calendarRoutes);
  await fastify.register(sheetsRoutes);
  await fastify.register(driveRoutes);
  await fastify.register(memoryRoutes);
  await fastify.register(dashboardRoutes);

  // ============================================================
  // INIT DATABASE
  // ============================================================
  getDatabase();

  // ============================================================
  // START SERVER
  // ============================================================
  try {
    await fastify.listen({ port: env.PORT, host: '0.0.0.0' });
    console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║        J A R V I S   A I   S E R V E R                 ║
║                                                        ║
║   🚀 Running on http://localhost:${env.PORT}           ║
║   📡 Environment: ${env.NODE_ENV.padEnd(24)}           ║
║   🧠 Gemini Model: ${env.GEMINI_MODEL.padEnd(21)}      ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
    `);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  for (const signal of signals) {
    process.on(signal, async () => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      closeDatabase();
      await fastify.close();
      process.exit(0);
    });
  }
}

bootstrap();
