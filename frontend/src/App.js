import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Component Imports
import Login from './components/Auth/Login';
import PrivateRoute from './components/Auth/PrivateRoute';
import Navbar from './components/Navbar';
import AdminDash from './components/Dashboard/AdminDash';
import ReceptionistDash from './components/Dashboard/ReceptionistDash';
import EmployeeDash from './components/Dashboard/EmployeeDash';
import RegisterVisitor from './components/Visitor/RegisterVisitor';
import VisitorCheckIn from './components/Visitor/VisitorCheckIn';
import VisitorCheckOut from './components/Visitor/VisitorCheckOut';
import VisitorHistory from './components/Visitor/VisitorHistory';
import PendingRequests from './components/Requests/PendingRequests';
import VisitorReports from './components/Reports/VisitorReports';
import VisitorSearch from './components/Search/VisitorSearch';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore user session from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  if (loading) return <div className="loading-screen">Initializing Visitor Pass System...</div>;

  return (
    <BrowserRouter>
      {user && <Navbar user={user} setUser={setUser} />}
      <Routes>
        {/* Public Login Route */}
        <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" replace />} />

        {/* Admin Protected Routes */}
        <Route
          path="/admin/dashboard"
          element={<PrivateRoute user={user} allowedRoles={['Admin']} element={<AdminDash />} />}
        />

        {/* Receptionist Protected Routes */}
        <Route
          path="/receptionist/dashboard"
          element={<PrivateRoute user={user} allowedRoles={['Receptionist']} element={<ReceptionistDash />} />}
        />
        <Route
          path="/receptionist/register-visitor"
          element={<PrivateRoute user={user} allowedRoles={['Receptionist']} element={<RegisterVisitor />} />}
        />
        <Route
          path="/receptionist/check-in"
          element={<PrivateRoute user={user} allowedRoles={['Receptionist']} element={<VisitorCheckIn />} />}
        />
        <Route
          path="/receptionist/check-out"
          element={<PrivateRoute user={user} allowedRoles={['Receptionist']} element={<VisitorCheckOut />} />}
        />
        <Route
          path="/receptionist/visitor-history"
          element={<PrivateRoute user={user} allowedRoles={['Receptionist']} element={<VisitorHistory />} />}
        />

        {/* Employee Protected Routes */}
        <Route
          path="/employee/dashboard"
          element={<PrivateRoute user={user} allowedRoles={['Employee']} element={<EmployeeDash />} />}
        />
        <Route
          path="/employee/pending-requests"
          element={<PrivateRoute user={user} allowedRoles={['Employee']} element={<PendingRequests />} />}
        />

        {/* Shared Protected Routes */}
        <Route
          path="/reports"
          element={<PrivateRoute user={user} allowedRoles={['Admin', 'Receptionist']} element={<VisitorReports />} />}
        />
        <Route
          path="/search"
          element={<PrivateRoute user={user} allowedRoles={['Admin', 'Receptionist']} element={<VisitorSearch />} />}
        />

        {/* Dynamic Default Role Redirect */}
        <Route
          path="/"
          element={
            user ? (
              user.role === 'Admin' ? (
                <Navigate to="/admin/dashboard" replace />
              ) : user.role === 'Receptionist' ? (
                <Navigate to="/receptionist/dashboard" replace />
              ) : (
                <Navigate to="/employee/dashboard" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Fallback Catch-all Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
