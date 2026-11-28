# Visitor Pass Management System (MERN)

A web app that replaces the paper visitor register at an office reception. Reception registers visitors and issues passes, employees approve their own guests, and admins see everything with reports.

## Roles

| Role | Can do |
|------|--------|
| **Receptionist** | Register visitors, check them in and out, see today's pending visits and visitor history |
| **Employee** | See requests for their guests, approve or reject |
| **Admin** | Create and remove users and employees, visitor reports, activity history |

## Features

- JWT login with role-based access on every API route
- Visit request → employee approval → check-in → check-out flow
- Visitor search and full history
- Reports for today, this week or a custom date range
- Admin activity log
- Separate dashboard for each role

## Tech stack

MongoDB · Mongoose · Express · React (Vite) · Node.js · JWT · bcrypt · Tailwind CSS · date-fns

## Run locally

1. Copy `.env.example` to `backend/.env` and fill in the values:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/vpms
   JWT_SECRET=change-me
   ```

2. Start the API:

   ```bash
   cd backend
   npm install
   npm run seed     # optional: sample users and visitors
   npm start        # http://localhost:5000
   ```

3. Start the web app:

   ```bash
   cd frontend
   npm install
   npm run dev      # http://localhost:5173
   ```

## API overview

| Route prefix | Purpose |
|--------------|---------|
| `/api/auth` | `register`, `login`, `me` |
| `/api/receptionist` | `dashboard`, `register-visitor`, `check-in`, `check-out`, `visitor-history`, `pending-today` |
| `/api/employee` | `dashboard-stats`, `pending-requests`, `approve-request`, `reject-request`, `all-requests` |
| `/api/admin` | `dashboard`, `users`, `create-user`, `create-employee`, `visitor-reports`, `activity-history` |
| `/api/reports` | `today`, `this-week`, `custom-range`, `search` |

## Deploy

`vercel.json` builds `frontend/` as a static site with SPA routing.
