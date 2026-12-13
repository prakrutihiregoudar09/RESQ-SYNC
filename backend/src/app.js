import path from 'path';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import organisationRoutes from './routes/organisationRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import coordinationRoutes from './routes/coordinationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import reachabilityRoutes from './routes/reachabilityRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

const app = express();

const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Safely serve uploaded incident photos (disallowing dotfiles and directory listings)
const uploadsPath = path.resolve(process.cwd(), 'uploads');
app.use(
  '/uploads',
  express.static(uploadsPath, {
    dotfiles: 'deny',
    index: false,
  }),
);

// Health-check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    service: 'RESQ-SYNC Backend API',
    timestamp: new Date().toISOString(),
  });
});

// Mount API route modules
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/organisations', organisationRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/coordination', coordinationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reachability', reachabilityRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
