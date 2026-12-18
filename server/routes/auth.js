import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import auth from '../middleware/auth.js';
import { jwtSecret } from '../config.js';

const router = express.Router();

// Accounts are created by an Admin (POST /api/admin/create-user); there is no public sign-up.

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
      jwtSecret(),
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
    res.status(500).json({ message: 'Login failed' });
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
