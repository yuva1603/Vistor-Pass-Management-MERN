import crypto from 'node:crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// "Today", "this week" and visit dates are office days, not UTC days. Servers (Vercel) run in UTC,
// so pin the process time zone before any date math. Node re-reads TZ when it is assigned.
process.env.TZ = process.env.APP_TIMEZONE || 'Asia/Kolkata';

// Demo accounts shown on the login page. They cannot be deleted, so the public demo keeps working.
export const DEMO_EMAILS = ['admin@test.com', 'receptionist@test.com', 'employee@test.com'];

let devSecret;
// JWT signing key. Required in production; in local dev a random one is made per run (logins reset on restart).
export function jwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('JWT_SECRET is not set');
  }
  devSecret ??= crypto.randomBytes(32).toString('hex');
  return devSecret;
}

// One shared connection, reused across requests (and across warm serverless invocations).
let connecting;
export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  const uri = process.env.MONGODB_URI;
  if (!uri) return Promise.reject(new Error('MONGODB_URI is not set (see .env.example)'));
  connecting ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((err) => {
    connecting = undefined; // allow a retry on the next request
    throw err;
  });
  return connecting;
}
