import mongoose from 'mongoose';

const VisitorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  company: { type: String, default: '' },
  idProof: { type: String, default: '' },
  checkInTime: { type: Date },
  checkOutTime: { type: Date },
  status: {
    type: String,
    enum: ['Registered', 'Approved', 'CheckedIn', 'CheckedOut', 'Rejected'],
    default: 'Registered'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

VisitorSchema.index({ phone: 1, checkInTime: 1 });

export default mongoose.models.Visitor || mongoose.model('Visitor', VisitorSchema);
