import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, designation, phone } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All required fields (name, email, password, role) must be provided' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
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

    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email, employeeId: user.employeeId },
      process.env.JWT_SECRET || 'vpms_secret_key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.role === 'Employee' && !user.employeeId) {
      let emp = await Employee.findOne({ email: user.email });
      if (!emp) {
        emp = new Employee({
          name: user.name,
          email: user.email,
          user: user._id
        });
        await emp.save();
      }
      user.employeeId = emp._id;
      await user.save();
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email, employeeId: user.employeeId },
      process.env.JWT_SECRET || 'vpms_secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// GET CURRENT USER
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password').populate('employeeId');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user' });
  }
});

export default router;
