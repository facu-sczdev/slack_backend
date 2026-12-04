import cors from 'cors';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import channelRoutes from './routes/channelRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import workspaceRoutes from './routes/workspaceRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
const allowedOrigins = [
  ...(process.env.URL_FRONTEND || '').split(','),
  'http://localhost:5173',
  'https://slack-frontend-eight.vercel.app'
]
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/channels', channelRoutes);
app.use('/api', messageRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
