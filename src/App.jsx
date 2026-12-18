import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import Login from './components/Auth/Login.jsx';
import PrivateRoute from './components/Auth/PrivateRoute.jsx';
import AdminDash from './components/Dashboard/AdminDash.jsx';
import AdminTeam from './components/Admin/AdminTeam.jsx';
import AdminActivity from './components/Admin/AdminActivity.jsx';
import ReceptionistDash from './components/Dashboard/ReceptionistDash.jsx';
import EmployeeDash from './components/Dashboard/EmployeeDash.jsx';
import RegisterVisitor from './components/Visitor/RegisterVisitor.jsx';
import VisitorCheckIn from './components/Visitor/VisitorCheckIn.jsx';
import VisitorCheckOut from './components/Visitor/VisitorCheckOut.jsx';
import VisitorHistory from './components/Visitor/VisitorHistory.jsx';
import PendingRequests from './components/Requests/PendingRequests.jsx';
import VisitorReports from './components/Reports/VisitorReports.jsx';
import VisitorSearch from './components/Search/VisitorSearch.jsx';

const HOME = { Admin: '/admin/dashboard', Receptionist: '/receptionist/dashboard', Employee: '/employee/dashboard' };

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || null;
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readStoredUser);

  const page = (roles, element) => (
    <PrivateRoute user={user} allowedRoles={roles} element={<Layout user={user} setUser={setUser}>{element}</Layout>} />
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login setUser={setUser} />} />

        <Route path="/admin/dashboard" element={page(['Admin'], <AdminDash />)} />
        <Route path="/admin/team" element={page(['Admin'], <AdminTeam />)} />
        <Route path="/admin/activity" element={page(['Admin'], <AdminActivity />)} />

        <Route path="/receptionist/dashboard" element={page(['Receptionist'], <ReceptionistDash />)} />
        <Route path="/receptionist/register-visitor" element={page(['Receptionist'], <RegisterVisitor />)} />
        <Route path="/receptionist/check-in" element={page(['Receptionist'], <VisitorCheckIn />)} />
        <Route path="/receptionist/check-out" element={page(['Receptionist'], <VisitorCheckOut />)} />
        <Route path="/receptionist/visitor-history" element={page(['Receptionist'], <VisitorHistory />)} />

        <Route path="/employee/dashboard" element={page(['Employee'], <EmployeeDash />)} />
        <Route path="/employee/pending-requests" element={page(['Employee'], <PendingRequests />)} />

        <Route path="/reports" element={page(['Admin', 'Receptionist'], <VisitorReports />)} />
        <Route path="/search" element={page(['Admin', 'Receptionist'], <VisitorSearch />)} />

        <Route path="/" element={<Navigate to={user ? HOME[user.role] || '/login' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
