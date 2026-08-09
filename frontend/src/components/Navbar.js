import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const adminLinks = [
    { path: '/admin/dashboard', label: '📊 Dashboard' },
    { path: '/reports', label: '📈 Reports' },
    { path: '/search', label: '🔍 Search' }
  ];

  const receptionistLinks = [
    { path: '/receptionist/dashboard', label: '📊 Dashboard' },
    { path: '/receptionist/register-visitor', label: '➕ Register Visitor' },
    { path: '/receptionist/check-in', label: '✅ Check-In' },
    { path: '/receptionist/check-out', label: '❌ Check-Out' },
    { path: '/receptionist/visitor-history', label: '📜 History' },
    { path: '/reports', label: '📈 Reports' },
    { path: '/search', label: '🔍 Search' }
  ];

  const employeeLinks = [
    { path: '/employee/dashboard', label: '📊 Dashboard' },
    { path: '/employee/pending-requests', label: '⏳ Pending Requests' }
  ];

  const getNavLinks = () => {
    if (user?.role === 'Admin') return adminLinks;
    if (user?.role === 'Receptionist') return receptionistLinks;
    if (user?.role === 'Employee') return employeeLinks;
    return [];
  };

  const navLinks = getNavLinks();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🏢 VPMS
        </Link>

        <div className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          <div className="navbar-links">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="navbar-user">
            <span className="user-info">
              👤 {user?.name} <span className="user-role">({user?.role})</span>
            </span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
