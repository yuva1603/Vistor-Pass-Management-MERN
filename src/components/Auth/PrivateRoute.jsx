import React from 'react';
import { Navigate } from 'react-router-dom';

// Signed-out users go to the login page; signed-in users on another role's page go to their own home.
export default function PrivateRoute({ user, allowedRoles, element }) {
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return element;
}
