import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaGamepad, FaHome, FaUsers, FaComments, FaBullhorn, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Home', icon: <FaHome /> },
    { path: '/rooms', label: 'Game Rooms', icon: <FaComments /> },
    { path: '/lfg', label: 'LFG Board', icon: <FaBullhorn /> },
    { path: '/players', label: 'Players', icon: <FaUsers /> },
    { path: '/profile', label: 'Profile', icon: <FaUser /> },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <FaGamepad className="logo-icon" />
          <span>ForgeLink</span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'active' : ''}`}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
