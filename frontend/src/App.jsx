import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Import refactored Tailwind components
import Login from './components/Auth/Login.jsx';
import PrivateRoute from './components/Auth/PrivateRoute.jsx';
import Navbar from './components/Navbar.jsx';
import AdminDash from './components/Dashboard/AdminDash.jsx';
import ReceptionistDash from './components/Dashboard/ReceptionistDash.jsx';
import EmployeeDash from './components/Dashboard/EmployeeDash.jsx';
import RegisterVisitor from './components/Visitor/RegisterVisitor.jsx';
import VisitorCheckIn from './components/Visitor/VisitorCheckIn.jsx';
import VisitorCheckOut from './components/Visitor/VisitorCheckOut.jsx';
import VisitorHistory from './components/Visitor/VisitorHistory.jsx';
import PendingRequests from './components/Requests/PendingRequests.jsx';
import VisitorReports from './components/Reports/VisitorReports.jsx';
import VisitorSearch from './components/Search/VisitorSearch.jsx';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white font-medium text-lg">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading VPMS Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        {user && <Navbar user={user} setUser={setUser} />}
        
        <main className="flex-1">
          <Routes>
            {/* Login Route */}
            <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" replace />} />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={<PrivateRoute user={user} allowedRoles={['Admin']} element={<AdminDash />} />}
            />

            {/* Receptionist Routes */}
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

            {/* Employee Routes */}
            <Route
              path="/employee/dashboard"
              element={<PrivateRoute user={user} allowedRoles={['Employee']} element={<EmployeeDash />} />}
            />
            <Route
              path="/employee/pending-requests"
              element={<PrivateRoute user={user} allowedRoles={['Employee']} element={<PendingRequests />} />}
            />

            {/* Shared Routes */}
            <Route
              path="/reports"
              element={<PrivateRoute user={user} allowedRoles={['Admin', 'Receptionist']} element={<VisitorReports />} />}
            />
            <Route
              path="/search"
              element={<PrivateRoute user={user} allowedRoles={['Admin', 'Receptionist']} element={<VisitorSearch />} />}
            />

            {/* Default Route */}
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
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
