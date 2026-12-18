import express from 'express';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import { DEMO_EMAILS } from '../config.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import VisitorRequest from '../models/VisitorRequest.js';
import ActivityLog from '../models/ActivityLog.js';

const router = express.Router();

// GET DASHBOARD DATA
router.get('/dashboard', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayVisitors = await VisitorRequest.find({
      visitDate: { $gte: today, $lt: tomorrow },
      status: { $in: ['Approved', 'CheckedIn', 'CheckedOut'] }
    }).populate('visitor');

    const currentlyInside = await VisitorRequest.find({
      status: 'CheckedIn'
    }).populate('visitor');

    const pendingRequests = await VisitorRequest.find({
      status: 'Pending'
    });

    const totalEmployees = await Employee.countDocuments();

    const scheduledVisitors = await VisitorRequest.find({
      visitDate: { $gte: tomorrow },
      status: { $in: ['Pending', 'Approved'] }
    }).populate('visitor');

    res.json({
      todayVisitors: todayVisitors.length,
      currentlyInside: currentlyInside.length,
      pendingRequests: pendingRequests.length,
      totalEmployees,
      scheduledVisitors: scheduledVisitors.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

// GET ALL USERS
router.get('/users', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// CREATE USER
router.post('/create-user', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const { name, email, password, role, department, designation, phone } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({ name, email, password, role });

    if (role === 'Employee') {
      let emp = await Employee.findOne({ email });
      if (!emp) {
        emp = new Employee({
          name,
          email,
          department: department || 'General',
          designation: designation || 'Staff',
          phone: phone || '',
          user: user._id
        });
        await emp.save();
      } else {
        emp.user = user._id;
        await emp.save();
      }
      user.employeeId = emp._id;
    }

    await user.save();

    res.status(201).json({
      message: 'User created successfully',
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating user' });
  }
});

// DELETE USER
router.delete('/users/:userId', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });
    if (String(target._id) === String(req.user.userId)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    if (DEMO_EMAILS.includes(target.email)) {
      return res.status(403).json({ message: 'Demo accounts cannot be deleted' });
    }
    await target.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// GET ALL EMPLOYEES
router.get('/employees', auth, roleCheck('Admin', 'Receptionist'), async (req, res) => {
  try {
    const employees = await Employee.find().populate('user', 'name email').sort({ name: 1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching employees' });
  }
});

// CREATE EMPLOYEE
router.post('/create-employee', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const { name, email, department, designation, phone, userId } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    const employee = new Employee({
      name,
      email,
      department,
      designation,
      phone,
      user: userId || undefined
    });
    await employee.save();

    if (userId) {
      await User.findByIdAndUpdate(userId, { employeeId: employee._id });
    }

    res.status(201).json({ message: 'Employee created successfully', employee });
  } catch (err) {
    res.status(500).json({ message: 'Error creating employee' });
  }
});

// GET VISITOR REPORTS
router.get('/visitor-reports', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const { from, to } = req.query;

    let query = {};
    if (from || to) {
      query.visitDate = {};
      if (from) query.visitDate.$gte = new Date(from);
      if (to) query.visitDate.$lte = new Date(to);
    }

    const reports = await VisitorRequest.find(query)
      .populate('visitor')
      .populate('employeeToVisit')
      .sort({ visitDate: -1 });

    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reports' });
  }
});

// GET ACTIVITY HISTORY
router.get('/activity-history', auth, roleCheck('Admin'), async (req, res) => {
  try {
    const history = await ActivityLog.find()
      .populate({
        path: 'visitorRequest',
        populate: [{ path: 'visitor' }, { path: 'employeeToVisit' }]
      })
      .populate('performedBy', 'name email role')
      .sort({ timestamp: -1 })
      .limit(100);

    res.json(history);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching activity history' });
  }
});

export default router;
