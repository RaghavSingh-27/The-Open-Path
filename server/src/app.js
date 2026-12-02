import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/environment.js';
import { sanitizeInputs } from './middleware/validationMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import healthRoutes from './routes/healthRoutes.js';
import defaultAuthRoutes from './routes/authRoutes.js';
import defaultUserRoutes from './routes/userRoutes.js';
import defaultPlaceRoutes from './routes/placeRoutes.js';
import defaultPathwayRoutes from './routes/pathwayRoutes.js';
import defaultRouteRoutes from './routes/routeRoutes.js';
import defaultReportRoutes from './routes/reportRoutes.js';
import defaultAdminRoutes from './routes/adminRoutes.js';

export function createApp({
  authRoutes = defaultAuthRoutes,
  userRoutes = defaultUserRoutes,
  placeRoutes = defaultPlaceRoutes,
  pathwayRoutes = defaultPathwayRoutes,
  routeRoutes = defaultRouteRoutes,
  reportRoutes = defaultReportRoutes,
  adminRoutes = defaultAdminRoutes,
} = {}) {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.CLIENT_ORIGINS.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.NODE_ENV === 'test' ? 5000 : 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please try again shortly.',
      },
    },
  });

  app.use('/api', globalLimiter);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeInputs);

  app.use('/uploads', express.static(env.UPLOAD_DIR));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/places', placeRoutes);
  app.use('/api/pathways', pathwayRoutes);
  app.use('/api/route', routeRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
