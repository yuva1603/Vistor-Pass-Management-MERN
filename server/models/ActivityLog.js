import mongoose from 'mongoose';

const ActivityLogSchema = new mongoose.Schema({
  visitorRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'VisitorRequest', required: true },
  action: {
    type: String,
    enum: ['Created', 'Approved', 'Rejected', 'CheckedIn', 'CheckedOut', 'Cancelled'],
    required: true
  },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  remarks: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);
