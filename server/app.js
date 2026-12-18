import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import { connectDB } from './config.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import receptionistRoutes from './routes/receptionist.js';
import employeeRoutes from './routes/employee.js';
import reportsRoutes from './routes/reports.js';

const app = express();

app.disable('x-powered-by');
// The web app is served from the same origin; CORS only matters for local tools.
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? false }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
  } catch {
    // reported below
  }
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ status: ok ? 'OK' : 'DB_UNAVAILABLE', databaseConnected: ok });
});

// Every API call needs the database: connect (or reuse the connection) first.
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    res.status(503).json({ message: 'Database is not available. Please try again in a moment.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/receptionist', receptionistRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/reports', reportsRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// Last-resort error handler: log the detail, never send stack traces to the browser.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.expose ? err.message : 'Something went wrong' });
});

export default app;
