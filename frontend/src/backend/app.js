import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import receptionistRoutes from './routes/receptionist.js';
import employeeRoutes from './routes/employee.js';
import reportsRoutes from './routes/reports.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/visitor_pass_db';

if (mongoose.connection.readyState === 0) {
  mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000
  })
  .then(() => console.log(`✅ MongoDB Connected to: ${MONGODB_URI}`))
  .catch(err => {
    console.log('\n⚠️  MongoDB Connection Warning:', err.message);
    console.log('💡  HOW TO FIX:');
    console.log('    1. If using MongoDB Atlas, set MONGODB_URI in your .env file.');
    console.log('    2. If using local MongoDB on Windows, start it via Command Prompt: net start MongoDB\n');
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({ 
    status: 'OK', 
    message: 'VPMS Backend operational',
    databaseConnected: dbConnected,
    dbStatus: dbConnected ? 'Connected' : 'Disconnected (Check MongoDB Service or MONGODB_URI in .env)'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/receptionist', receptionistRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/reports', reportsRoutes);

export default app;
