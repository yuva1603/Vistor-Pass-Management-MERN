// Demo data: 3 login accounts (one per role), 4 employees and a spread of visits around today.
// Safe to re-run: keeps other users, replaces all visitors, visits and activity logs.
// Usage: npm run seed   (needs MONGODB_URI in .env)
import mongoose from 'mongoose';
import { connectDB } from './config.js';
import User from './models/User.js';
import Employee from './models/Employee.js';
import Visitor from './models/Visitor.js';
import VisitorRequest from './models/VisitorRequest.js';
import ActivityLog from './models/ActivityLog.js';

const DEMO_PASSWORD = 'password123'; // shown on the login page on purpose: this is a public demo

const employees = [
  { name: 'Karthik Raman', email: 'employee@test.com', department: 'Engineering', designation: 'Senior Developer', phone: '9840000001', login: true },
  { name: 'Priya Sundar', email: 'priya.s@demo.local', department: 'Human Resources', designation: 'HR Manager', phone: '9840000002' },
  { name: 'Arun Kumar', email: 'arun.k@demo.local', department: 'Finance', designation: 'Accounts Lead', phone: '9840000003' },
  { name: 'Deepa Mohan', email: 'deepa.m@demo.local', department: 'Sales', designation: 'Regional Sales Head', phone: '9840000004' },
];

const visitors = [
  ['Suresh Babu', 'suresh@abcsoft.in', '9876500001', 'ABC Software'],
  ['Lakshmi Narayanan', 'lakshmi@tcsl.in', '9876500002', 'TCSL Consulting'],
  ['Vignesh Prakash', 'vignesh@gmail.com', '9876500003', ''],
  ['Anitha Joseph', 'anitha@printhub.in', '9876500004', 'PrintHub'],
  ['Ramesh Iyer', 'ramesh@auditco.in', '9876500005', 'AuditCo LLP'],
  ['Divya Krishnan', 'divya@talentbridge.in', '9876500006', 'TalentBridge'],
  ['Hari Shankar', 'hari@cloudnet.in', '9876500007', 'CloudNet'],
  ['Meena Sekar', 'meena@gmail.com', '9876500008', ''],
];

// [visitorIdx, employeeIdx, dayOffset, time, purpose, status]
const visits = [
  [0, 0, 0, '11:30', 'Project kickoff meeting', 'Pending'],
  [1, 1, 0, '12:00', 'Candidate interview panel', 'Pending'],
  [2, 2, 0, '10:00', 'Invoice clarification', 'Approved'],
  [3, 3, 0, '09:30', 'Brochure printing samples', 'CheckedIn'],
  [4, 2, 0, '09:00', 'Quarterly audit', 'CheckedOut'],
  [5, 1, -1, '15:00', 'Campus hiring discussion', 'CheckedOut'],
  [6, 0, -1, '14:00', 'Server migration review', 'CheckedOut'],
  [7, 3, -2, '11:00', 'Product demo', 'Rejected'],
  [0, 3, -3, '16:30', 'Partnership discussion', 'CheckedOut'],
  [6, 0, 1, '10:30', 'Follow-up on migration', 'Approved'],
];

const at = (dayOffset, hhmm) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  const [h, m] = hhmm.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  return d;
};

async function upsertUser(email, fields) {
  let user = await User.findOne({ email });
  if (!user) user = new User({ email, ...fields });
  else Object.assign(user, fields);
  user.password = DEMO_PASSWORD; // re-hashed by the model's pre-save hook
  await user.save();
  return user;
}

async function main() {
  await connectDB();

  const admin = await upsertUser('admin@test.com', { name: 'Admin (Demo)', role: 'Admin' });
  const reception = await upsertUser('receptionist@test.com', { name: 'Kavitha (Front Desk)', role: 'Receptionist' });

  const empDocs = [];
  for (const e of employees) {
    const { login, ...data } = e;
    const doc = await Employee.findOneAndUpdate({ email: e.email }, data, { upsert: true, new: true });
    if (login) {
      const user = await upsertUser(e.email, { name: e.name, role: 'Employee', employeeId: doc._id });
      doc.user = user._id;
      await doc.save();
    }
    empDocs.push(doc);
  }
  const karthikUser = await User.findOne({ email: 'employee@test.com' });

  await Promise.all([Visitor.deleteMany({}), VisitorRequest.deleteMany({}), ActivityLog.deleteMany({})]);

  const visitorDocs = await Visitor.insertMany(
    visitors.map(([name, email, phone, company]) => ({ name, email, phone, company })),
  );

  for (const [vi, ei, day, time, purpose, status] of visits) {
    const arrival = at(day, time);
    const req = new VisitorRequest({
      visitor: visitorDocs[vi]._id,
      employeeToVisit: empDocs[ei]._id,
      visitDate: at(day, '00:00'),
      expectedArrivalTime: time,
      purpose,
      status,
      createdBy: reception._id,
      createdAt: new Date(arrival.getTime() - 26 * 3600e3),
    });
    const approver = ei === 0 ? karthikUser._id : admin._id;
    const log = [['Created', reception._id, req.createdAt]];
    if (status !== 'Pending') {
      if (status === 'Rejected') {
        req.remarks = 'Not available that day, please reschedule';
        log.push(['Rejected', approver, new Date(arrival.getTime() - 20 * 3600e3)]);
      } else {
        req.approvedBy = approver;
        req.remarks = 'Approved';
        log.push(['Approved', approver, new Date(arrival.getTime() - 20 * 3600e3)]);
      }
    }
    if (status === 'CheckedIn' || status === 'CheckedOut') {
      req.checkInTime = new Date(arrival.getTime() + 5 * 60e3);
      req.checkedInBy = reception._id;
      log.push(['CheckedIn', reception._id, req.checkInTime]);
    }
    if (status === 'CheckedOut') {
      req.checkOutTime = new Date(arrival.getTime() + 65 * 60e3);
      req.checkedOutBy = reception._id;
      log.push(['CheckedOut', reception._id, req.checkOutTime]);
    }
    await req.save();
    await ActivityLog.insertMany(
      log.map(([action, performedBy, timestamp]) => ({ visitorRequest: req._id, action, performedBy, timestamp })),
    );
    const v = visitorDocs[vi];
    v.status = status === 'Pending' ? 'Registered' : status;
    if (req.checkInTime) v.checkInTime = req.checkInTime;
    if (req.checkOutTime) v.checkOutTime = req.checkOutTime;
    await v.save();
  }

  console.log(`Seeded: 3 demo logins (password: ${DEMO_PASSWORD}), ${empDocs.length} employees, ${visitorDocs.length} visitors, ${visits.length} visits`);
}

main()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
