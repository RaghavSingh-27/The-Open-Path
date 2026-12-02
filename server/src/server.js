import { env, validateEnvironment } from './config/environment.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { buildGraphCache } from './services/graphService.js';
import { createApp } from './app.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import placeRoutes from './routes/placeRoutes.js';
import pathwayRoutes from './routes/pathwayRoutes.js';
import routeRoutes from './routes/routeRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export async function startServer() {
  validateEnvironment();

  await connectDatabase(env.MONGO_URI);
  await buildGraphCache();

  const app = createApp({
    authRoutes,
    userRoutes,
    placeRoutes,
    pathwayRoutes,
    routeRoutes,
    reportRoutes,
    adminRoutes,
  });

  const server = app.listen(env.PORT, () => {
    console.log(`PathAble server listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  return server;
}

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer().catch((err) => {
    console.error('Failed to start PathAble server:', err);
    process.exit(1);
  });
}
