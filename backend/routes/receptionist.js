import express from 'express';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import Visitor from '../models/Visitor.js';
import VisitorRequest from '../models/VisitorRequest.js';
import ActivityLog from '../models/ActivityLog.js';
import rules from '../services/businessRules.js';

const router = express.Router();

// GET RECEPTIONIST DASHBOARD STATS
router.get('/dashboard', auth, roleCheck('Receptionist'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayVisitors = await VisitorRequest.countDocuments({
      visitDate: { $gte: today, $lt: tomorrow }
    });

    const currentlyInside = await VisitorRequest.countDocuments({
      status: 'CheckedIn'
    });

    const approvedPendingCheckIn = await VisitorRequest.countDocuments({
      visitDate: { $gte: today, $lt: tomorrow },
      status: 'Approved'
    });

    const pendingApprovals = await VisitorRequest.countDocuments({
      visitDate: { $gte: today, $lt: tomorrow },
      status: 'Pending'
    });

    res.json({
      todayVisitors,
      currentlyInside,
      approvedPendingCheckIn,
      pendingApprovals
    });
  } catch (err) {
    res.status(500).json({ message: 'Error loading dashboard stats', error: err.message });
  }
});

// REGISTER VISITOR (Receptionist)
router.post('/register-visitor', auth, roleCheck('Receptionist'), async (req, res) => {
  try {
    const { visitorName, visitorEmail, visitorPhone, visitorCompany, employeeId, visitDate, arrivalTime, purpose } = req.body;

    if (!visitorName || !visitorEmail || !visitorPhone || !employeeId || !visitDate || !arrivalTime || !purpose) {
      return res.status(400).json({ message: 'All fields required' });
    }

    // Rule 3: Visit date cannot be earlier than current date
    if (!rules.validateVisitDate(visitDate)) {
      return res.status(400).json({ message: 'Rule 3 Violation: Visit date cannot be in the past' });
    }

    // Rule 4: For today's registrations, expected arrival time cannot be earlier than current time
    if (!rules.validateArrivalTime(visitDate, arrivalTime)) {
      return res.status(400).json({ message: "Rule 4 Violation: Expected arrival time cannot be in the past for today's visits" });
    }

    let visitor = await Visitor.findOne({ email: visitorEmail, phone: visitorPhone });
    if (!visitor) {
      visitor = new Visitor({
        name: visitorName,
        email: visitorEmail,
        phone: visitorPhone,
        company: visitorCompany || ''
      });
      await visitor.save();
    }

    // Rule 1: A visitor cannot have more than one active visit at the same time
    const canHaveActiveVisit = await rules.checkActiveVisit(visitor._id, visitDate);
    if (!canHaveActiveVisit) {
      return res.status(400).json({ message: 'Rule 1 Violation: Visitor already has an active or approved visit on this date' });
    }

    // Rule 2: Duplicate visitor registrations for the same visitor on the same date should not be allowed
    const isNotDuplicate = await rules.checkDuplicateRegistration(visitor._id, visitDate);
    if (!isNotDuplicate) {
      return res.status(400).json({ message: 'Rule 2 Violation: Duplicate registration for this visitor on the same date' });
    }

    // Rule 5: An employee cannot have more than three pending visitor requests awaiting approval
    const canAddRequest = await rules.checkPendingLimit(employeeId);
    if (!canAddRequest) {
      return res.status(400).json({ message: 'Rule 5 Violation: Target employee has reached maximum pending requests limit (3)' });
    }

    const visitorRequest = new VisitorRequest({
      visitor: visitor._id,
      employeeToVisit: employeeId,
      visitDate: new Date(visitDate),
      expectedArrivalTime: arrivalTime,
      purpose: purpose,
      createdBy: req.user.userId,
      status: 'Pending'
    });
    await visitorRequest.save();

    const activityLog = new ActivityLog({
      visitorRequest: visitorRequest._id,
      action: 'Created',
      performedBy: req.user.userId
    });
    await activityLog.save();

    res.status(201).json({
      message: 'Visitor registered successfully! Employee will review the request.',
      visitorRequest
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// CHECK-IN VISITOR
router.post('/check-in', auth, roleCheck('Receptionist'), async (req, res) => {
  try {
    const { visitorRequestId } = req.body;

    const visitorRequest = await VisitorRequest.findById(visitorRequestId).populate('visitor');
    if (!visitorRequest) {
      return res.status(404).json({ message: 'Visitor request not found' });
    }

    // Rule 6: Visitors can only be checked in after approval
    const canCheckIn = await rules.validateCheckIn(visitorRequestId);
    if (!canCheckIn) {
      return res.status(400).json({ message: 'Rule 6 Violation: Visitor request must be Approved before check-in' });
    }

    // Rule 7: A visitor who is already checked in cannot be checked in again until checked out
    const canCheckInDouble = await rules.validateCheckInDouble(visitorRequest.visitor._id, visitorRequest.visitDate);
    if (!canCheckInDouble) {
      return res.status(400).json({ message: 'Rule 7 Violation: Visitor is already checked in and must check out first' });
    }

    // Rule 9: Rejected visitor requests cannot be checked in
    const notRejected = await rules.validateRejectedCheckIn(visitorRequestId);
    if (!notRejected) {
      return res.status(400).json({ message: 'Rule 9 Violation: Rejected visitor requests cannot be checked in' });
    }

    const checkInDate = new Date();

    visitorRequest.status = 'CheckedIn';
    visitorRequest.checkInTime = checkInDate;
    visitorRequest.checkedInBy = req.user.userId;
    await visitorRequest.save();

    visitorRequest.visitor.status = 'CheckedIn';
    visitorRequest.visitor.checkInTime = checkInDate;
    await visitorRequest.visitor.save();

    const activityLog = new ActivityLog({
      visitorRequest: visitorRequestId,
      action: 'CheckedIn',
      performedBy: req.user.userId
    });
    await activityLog.save();

    res.json({ message: 'Visitor checked in successfully', visitorRequest });
  } catch (err) {
    res.status(500).json({ message: 'Check-in failed', error: err.message });
  }
});

// CHECK-OUT VISITOR
router.post('/check-out', auth, roleCheck('Receptionist'), async (req, res) => {
  try {
    const { visitorRequestId } = req.body;

    const visitorRequest = await VisitorRequest.findById(visitorRequestId).populate('visitor');
    if (!visitorRequest) {
      return res.status(404).json({ message: 'Visitor request not found' });
    }

    const checkOutTime = new Date();

    // Rule 8: Check-out time must always be later than check-in time
    const isValidCheckOut = rules.validateCheckOutTime(visitorRequest.checkInTime, checkOutTime);
    if (!isValidCheckOut) {
      return res.status(400).json({ message: 'Rule 8 Violation: Check-out time must be later than check-in time' });
    }

    visitorRequest.status = 'CheckedOut';
    visitorRequest.checkOutTime = checkOutTime;
    visitorRequest.checkedOutBy = req.user.userId;
    await visitorRequest.save();

    visitorRequest.visitor.status = 'CheckedOut';
    visitorRequest.visitor.checkOutTime = checkOutTime;
    await visitorRequest.visitor.save();

    const activityLog = new ActivityLog({
      visitorRequest: visitorRequestId,
      action: 'CheckedOut',
      performedBy: req.user.userId
    });
    await activityLog.save();

    res.json({ message: 'Visitor checked out successfully', visitorRequest });
  } catch (err) {
    res.status(500).json({ message: 'Check-out failed', error: err.message });
  }
});

// GET VISITOR HISTORY
router.get('/visitor-history', auth, roleCheck('Receptionist'), async (req, res) => {
  try {
    const { search, status, dateFrom, dateTo } = req.query;

    let query = {};

    if (status) query.status = status;

    if (dateFrom || dateTo) {
      query.visitDate = {};
      if (dateFrom) query.visitDate.$gte = new Date(dateFrom);
      if (dateTo) query.visitDate.$lte = new Date(dateTo);
    }

    let history = await VisitorRequest.find(query)
      .populate('visitor')
      .populate('employeeToVisit')
      .sort({ createdAt: -1 });

    if (search) {
      const term = search.toLowerCase();
      history = history.filter(item => 
        (item.visitor && item.visitor.name && item.visitor.name.toLowerCase().includes(term)) ||
        (item.visitor && item.visitor.email && item.visitor.email.toLowerCase().includes(term)) ||
        (item.employeeToVisit && item.employeeToVisit.name && item.employeeToVisit.name.toLowerCase().includes(term))
      );
    }

    res.json(history);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching history', error: err.message });
  }
});

// GET PENDING VISITORS (Today)
router.get('/pending-today', auth, roleCheck('Receptionist'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const pending = await VisitorRequest.find({
      visitDate: { $gte: today, $lt: tomorrow },
      status: { $in: ['Pending', 'Approved', 'CheckedIn'] }
    })
      .populate('visitor')
      .populate('employeeToVisit');

    res.json(pending);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching pending visitors', error: err.message });
  }
});

export default router;
