import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import receptionistRoutes from './routes/receptionist.js';
import employeeRoutes from './routes/employee.js';
import reportsRoutes from './routes/reports.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/visitor_pass_db';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
})
.then(() => console.log(`✅ MongoDB connected successfully to ${MONGODB_URI}`))
.catch(err => {
  console.log('\n⚠️ MongoDB Connection Error:', err.message);
  console.log('💡 HOW TO FIX:');
  console.log('   1. If using MongoDB Atlas (Cloud), paste your cluster URI into backend/.env under MONGODB_URI=...');
  console.log('   2. If using local MongoDB on Windows, run this in Administrator Command Prompt: net start MongoDB\n');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/receptionist', receptionistRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/reports', reportsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'VPMS Backend operational',
    dbState: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 VPMS Backend running on port ${PORT}`));
