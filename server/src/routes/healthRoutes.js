import { Router } from 'express';
import { getDatabaseStatus } from '../config/database.js';
import { getGraphStats } from '../services/graphService.js';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDatabaseStatus();
  const graph = getGraphStats();

  res.status(200).json({
    success: true,
    data: {
      status: db.connected ? 'ok' : 'degraded',
      service: 'pathable-api',
      timestamp: new Date().toISOString(),
      database: db,
      graph,
    },
  });
});

export default router;
