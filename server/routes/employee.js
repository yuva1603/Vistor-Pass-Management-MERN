import express from 'express';
import auth from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';
import VisitorRequest from '../models/VisitorRequest.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';

const router = express.Router();

const getEmployeeId = async (reqUser) => {
  if (reqUser.employeeId) return reqUser.employeeId;
  const user = await User.findById(reqUser.userId);
  return user?.employeeId;
};

// GET EMPLOYEE DASHBOARD STATS
router.get('/dashboard-stats', auth, roleCheck('Employee'), async (req, res) => {
  try {
    const employeeId = await getEmployeeId(req.user);
    if (!employeeId) {
      return res.json({ pendingCount: 0, approvedTodayCount: 0, totalCount: 0 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const pendingCount = await VisitorRequest.countDocuments({
      employeeToVisit: employeeId,
      status: 'Pending'
    });

    const approvedTodayCount = await VisitorRequest.countDocuments({
      employeeToVisit: employeeId,
      visitDate: { $gte: today, $lt: tomorrow },
      status: 'Approved'
    });

    const totalCount = await VisitorRequest.countDocuments({
      employeeToVisit: employeeId
    });

    res.json({ pendingCount, approvedTodayCount, totalCount });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// GET PENDING REQUESTS FOR EMPLOYEE
router.get('/pending-requests', auth, roleCheck('Employee'), async (req, res) => {
  try {
    const employeeId = await getEmployeeId(req.user);
    if (!employeeId) return res.json([]);

    const requests = await VisitorRequest.find({
      employeeToVisit: employeeId,
      status: 'Pending'
    })
      .populate('visitor')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching requests' });
  }
});

// APPROVE VISITOR REQUEST
router.post('/approve-request', auth, roleCheck('Employee'), async (req, res) => {
  try {
    const { visitorRequestId, remarks } = req.body;

    const visitorRequest = await VisitorRequest.findById(visitorRequestId).populate('visitor');
    if (!visitorRequest) {
      return res.status(404).json({ message: 'Visitor request not found' });
    }

    const myEmployeeId = await getEmployeeId(req.user);
    if (!myEmployeeId || String(visitorRequest.employeeToVisit) !== String(myEmployeeId)) {
      return res.status(403).json({ message: 'This visit is for another employee' });
    }

    if (visitorRequest.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending requests can be approved' });
    }

    visitorRequest.status = 'Approved';
    visitorRequest.approvedBy = req.user.userId;
    visitorRequest.remarks = remarks || 'Approved by employee';
    await visitorRequest.save();

    if (visitorRequest.visitor) {
      visitorRequest.visitor.status = 'Approved';
      await visitorRequest.visitor.save();
    }

    const activityLog = new ActivityLog({
      visitorRequest: visitorRequestId,
      action: 'Approved',
      performedBy: req.user.userId,
      remarks: remarks || 'Approved by employee'
    });
    await activityLog.save();

    res.json({ message: 'Request approved successfully', visitorRequest });
  } catch (err) {
    res.status(500).json({ message: 'Approval failed' });
  }
});

// REJECT VISITOR REQUEST
router.post('/reject-request', auth, roleCheck('Employee'), async (req, res) => {
  try {
    const { visitorRequestId, remarks } = req.body;

    const visitorRequest = await VisitorRequest.findById(visitorRequestId).populate('visitor');
    if (!visitorRequest) {
      return res.status(404).json({ message: 'Visitor request not found' });
    }

    const myEmployeeId = await getEmployeeId(req.user);
    if (!myEmployeeId || String(visitorRequest.employeeToVisit) !== String(myEmployeeId)) {
      return res.status(403).json({ message: 'This visit is for another employee' });
    }

    if (visitorRequest.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending requests can be rejected' });
    }

    visitorRequest.status = 'Rejected';
    visitorRequest.remarks = remarks || 'Rejected by employee';
    await visitorRequest.save();

    if (visitorRequest.visitor) {
      visitorRequest.visitor.status = 'Rejected';
      await visitorRequest.visitor.save();
    }

    const activityLog = new ActivityLog({
      visitorRequest: visitorRequestId,
      action: 'Rejected',
      performedBy: req.user.userId,
      remarks: remarks || 'Rejected by employee'
    });
    await activityLog.save();

    res.json({ message: 'Request rejected successfully', visitorRequest });
  } catch (err) {
    res.status(500).json({ message: 'Rejection failed' });
  }
});

// GET ALL VISITOR REQUESTS FOR LOGGED IN EMPLOYEE
router.get('/all-requests', auth, roleCheck('Employee'), async (req, res) => {
  try {
    const employeeId = await getEmployeeId(req.user);
    if (!employeeId) return res.json([]);

    const requests = await VisitorRequest.find({
      employeeToVisit: employeeId
    })
      .populate('visitor')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching requests' });
  }
});

export default router;
