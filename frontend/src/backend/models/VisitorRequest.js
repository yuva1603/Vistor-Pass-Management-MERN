import mongoose from 'mongoose';

const VisitorRequestSchema = new mongoose.Schema({
  visitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
  employeeToVisit: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  visitDate: { type: Date, required: true },
  expectedArrivalTime: { type: String, required: true },
  purpose: { type: String, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'CheckedIn', 'CheckedOut', 'Cancelled'],
    default: 'Pending'
  },
  remarks: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  checkedOutBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  checkInTime: { type: Date },
  checkOutTime: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

VisitorRequestSchema.index({ visitor: 1, visitDate: 1 });
VisitorRequestSchema.index({ employeeToVisit: 1, status: 1 });

export default mongoose.models.VisitorRequest || mongoose.model('VisitorRequest', VisitorRequestSchema);
