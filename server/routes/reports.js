import express from 'express';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import VisitorRequest from '../models/VisitorRequest.js';

const router = express.Router();

// GET SUMMARY REPORT - TODAY
router.get('/today', auth, roleCheck('Admin', 'Receptionist'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const data = await VisitorRequest.find({
      visitDate: { $gte: today, $lt: tomorrow }
    }).populate('visitor').populate('employeeToVisit');

    const stats = {
      total: data.length,
      approved: data.filter(d => d.status === 'Approved').length,
      checkedIn: data.filter(d => d.status === 'CheckedIn').length,
      checkedOut: data.filter(d => d.status === 'CheckedOut').length,
      rejected: data.filter(d => d.status === 'Rejected').length,
      pending: data.filter(d => d.status === 'Pending').length
    };

    res.json({ dateRange: 'Today', stats, records: data });
  } catch (err) {
    res.status(500).json({ message: 'Error generating report' });
  }
});

// GET SUMMARY REPORT - THIS WEEK
router.get('/this-week', auth, roleCheck('Admin', 'Receptionist'), async (req, res) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    const data = await VisitorRequest.find({
      visitDate: { $gte: startOfWeek, $lt: endOfWeek }
    }).populate('visitor').populate('employeeToVisit');

    const stats = {
      total: data.length,
      approved: data.filter(d => d.status === 'Approved').length,
      checkedIn: data.filter(d => d.status === 'CheckedIn').length,
      checkedOut: data.filter(d => d.status === 'CheckedOut').length,
      rejected: data.filter(d => d.status === 'Rejected').length,
      pending: data.filter(d => d.status === 'Pending').length
    };

    res.json({ dateRange: 'This Week', stats, records: data });
  } catch (err) {
    res.status(500).json({ message: 'Error generating report' });
  }
});

// GET SUMMARY REPORT - CUSTOM DATE RANGE
router.post('/custom-range', auth, roleCheck('Admin', 'Receptionist'), async (req, res) => {
  try {
    const { startDate, endDate } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const data = await VisitorRequest.find({
      visitDate: { $gte: start, $lte: end }
    }).populate('visitor').populate('employeeToVisit');

    const stats = {
      total: data.length,
      approved: data.filter(d => d.status === 'Approved').length,
      checkedIn: data.filter(d => d.status === 'CheckedIn').length,
      checkedOut: data.filter(d => d.status === 'CheckedOut').length,
      rejected: data.filter(d => d.status === 'Rejected').length,
      pending: data.filter(d => d.status === 'Pending').length
    };

    res.json({ dateRange: `${startDate} to ${endDate}`, stats, records: data });
  } catch (err) {
    res.status(500).json({ message: 'Error generating report' });
  }
});

// SEARCH VISITORS
router.get('/search', auth, roleCheck('Admin', 'Receptionist'), async (req, res) => {
  try {
    const { visitorName, employeeName, visitDate, status } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (visitDate) {
      const date = new Date(visitDate);
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.visitDate = { $gte: start, $lte: end };
    }

    let results = await VisitorRequest.find(query)
      .populate('visitor')
      .populate('employeeToVisit')
      .sort({ visitDate: -1, expectedArrivalTime: -1 });

    if (visitorName) {
      const term = visitorName.toLowerCase();
      results = results.filter(r => 
        r.visitor && r.visitor.name && r.visitor.name.toLowerCase().includes(term)
      );
    }

    if (employeeName) {
      const term = employeeName.toLowerCase();
      results = results.filter(r => 
        r.employeeToVisit && r.employeeToVisit.name && r.employeeToVisit.name.toLowerCase().includes(term)
      );
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Error searching visitors' });
  }
});

export default router;
