import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import './Auth.css';

const Login = ({ setUser }) => {
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '',
    name: '',
    department: '',
    designation: '',
    phone: ''
  });
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('Receptionist');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authAPI.login(formData.email, formData.password);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      
      if (res.data.user.role === 'Admin') navigate('/admin/dashboard');
      else if (res.data.user.role === 'Receptionist') navigate('/receptionist/dashboard');
      else if (res.data.user.role === 'Employee') navigate('/employee/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authAPI.register(
        formData.name,
        formData.email,
        formData.password,
        role,
        formData.department,
        formData.designation,
        formData.phone
      );
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      
      if (role === 'Admin') navigate('/admin/dashboard');
      else if (role === 'Receptionist') navigate('/receptionist/dashboard');
      else if (role === 'Employee') navigate('/employee/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>🏢 Visitor Pass System</h1>
        <p className="auth-subtitle">Secure Access Management</p>
        
        {error && <div className="alert alert-error">{error}</div>}

        {isRegister ? (
          <form onSubmit={handleRegister}>
            <h2>Create Account</h2>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Admin">Administrator</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Employee">Employee</option>
              </select>
            </div>

            {role === 'Employee' && (
              <>
                <input
                  type="text"
                  name="department"
                  placeholder="Department (e.g. IT, HR, Sales)"
                  value={formData.department}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  name="designation"
                  placeholder="Designation (e.g. Lead Engineer)"
                  value={formData.designation}
                  onChange={handleChange}
                />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </>
            )}

            <button type="submit" disabled={loading}>{loading ? 'Registering...' : 'Register'}</button>
            <p>
              Already have an account?{' '}
              <button type="button" onClick={() => setIsRegister(false)} className="link-btn">
                Login here
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <h2>Sign In</h2>
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
            
            <div className="demo-credentials">
              <p><strong>Demo Accounts:</strong></p>
              <small>Admin: admin@test.com / password123</small><br/>
              <small>Receptionist: receptionist@test.com / password123</small><br/>
              <small>Employee: employee@test.com / password123</small>
            </div>

            <p>
              Don't have an account?{' '}
              <button type="button" onClick={() => setIsRegister(true)} className="link-btn">
                Register account
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
