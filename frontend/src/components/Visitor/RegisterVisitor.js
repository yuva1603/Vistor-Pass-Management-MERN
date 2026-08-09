import React, { useState, useEffect } from 'react';
import { receptionistAPI, adminAPI } from '../../services/api';
import '../../styles/Dashboard.css';

const RegisterVisitor = () => {
  const [formData, setFormData] = useState({
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    visitorCompany: '',
    employeeId: '',
    visitDate: '',
    arrivalTime: '',
    purpose: ''
  });

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await adminAPI.getEmployees();
      setEmployees(res.data);
    } catch (err) {
      setError('Failed to load employee list');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const validateForm = () => {
    if (!formData.visitorName || !formData.visitorEmail || !formData.visitorPhone) {
      setError('Visitor name, email, and phone number are required');
      return false;
    }

    if (!formData.employeeId) {
      setError('Please select an employee to visit');
      return false;
    }

    if (!formData.visitDate) {
      setError('Visit date is required');
      return false;
    }

    // Rule 3: Visit date cannot be earlier than current date
    const visitDate = new Date(formData.visitDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (visitDate < today) {
      setError('Rule 3 Violation: Visit date cannot be in the past');
      return false;
    }

    // Rule 4: For today's registrations, expected arrival time cannot be earlier than current time
    if (visitDate.toDateString() === today.toDateString() && formData.arrivalTime) {
      const now = new Date();
      const [hours, minutes] = formData.arrivalTime.split(':').map(Number);
      const arrivalMinutes = hours * 60 + minutes;
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      if (arrivalMinutes < currentMinutes) {
        setError("Rule 4 Violation: Expected arrival time cannot be in the past for today's visits");
        return false;
      }
    }

    if (!formData.purpose) {
      setError('Purpose of visit is required');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await receptionistAPI.registerVisitor({
        visitorName: formData.visitorName,
        visitorEmail: formData.visitorEmail,
        visitorPhone: formData.visitorPhone,
        visitorCompany: formData.visitorCompany,
        employeeId: formData.employeeId,
        visitDate: formData.visitDate,
        arrivalTime: formData.arrivalTime,
        purpose: formData.purpose
      });

      setSuccess(res.data.message || 'Visitor registered successfully! Employee notified for approval.');
      setFormData({
        visitorName: '',
        visitorEmail: '',
        visitorPhone: '',
        visitorCompany: '',
        employeeId: '',
        visitDate: '',
        arrivalTime: '',
        purpose: ''
      });

      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <h1>➕ Register Visitor Pass</h1>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div className="section" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <h2>1. Visitor Personal Information</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Visitor Name *</label>
              <input
                type="text"
                name="visitorName"
                value={formData.visitorName}
                onChange={handleChange}
                placeholder="Full name"
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                name="visitorEmail"
                value={formData.visitorEmail}
                onChange={handleChange}
                placeholder="email@domain.com"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="visitorPhone"
                value={formData.visitorPhone}
                onChange={handleChange}
                placeholder="Mobile number"
                required
              />
            </div>
            <div className="form-group">
              <label>Organization / Company</label>
              <input
                type="text"
                name="visitorCompany"
                value={formData.visitorCompany}
                onChange={handleChange}
                placeholder="Company name (optional)"
              />
            </div>
          </div>

          <h2>2. Visit Schedule & Purpose</h2>

          <div className="form-group">
            <label>Employee to Visit *</label>
            <select
              name="employeeId"
              value={formData.employeeId}
              onChange={handleChange}
              required
            >
              <option value="">-- Select Employee --</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.department} - {emp.designation})
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Visit Date *</label>
              <input
                type="date"
                name="visitDate"
                value={formData.visitDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Expected Arrival Time *</label>
              <input
                type="time"
                name="arrivalTime"
                value={formData.arrivalTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Purpose of Visit *</label>
            <textarea
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              placeholder="Detailed purpose of the visit..."
              rows="3"
              required
            ></textarea>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Submitting Registration...' : 'Submit Visitor Pass Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterVisitor;
