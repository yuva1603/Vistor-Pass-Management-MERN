import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ user, allowedRoles, element }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="access-denied">
        <h1>🔒 Access Denied</h1>
        <p>You do not have administrative permissions to view this page.</p>
        <p>Your current role: <strong>{user.role}</strong></p>
      </div>
    );
  }

  return element;
};

export default PrivateRoute;
