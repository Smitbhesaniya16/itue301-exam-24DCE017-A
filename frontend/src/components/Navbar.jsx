import React from 'react';
import { NavLink } from 'react-router-dom';

// Task 2: Navigation component containing links to all three routes without full-page reload
const Navbar = () => {
  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <NavLink to="/" className="navbar-brand">
          <div className="brand-logo">📚</div>
          <div className="brand-text">
            <span className="brand-name">LibTrack</span>
            <span className="brand-tagline">Library Management</span>
          </div>
        </NavLink>

        <ul className="nav-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="nav-icon">🏠</span> Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/books" className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="nav-icon">📖</span> Books Directory
            </NavLink>
          </li>
          <li>
            <NavLink to="/borrow" className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="nav-icon">📝</span> Borrow Book
            </NavLink>
          </li>
          <li>
            <NavLink to="/middleware" className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="nav-icon">⚡</span> Middleware & APIs
            </NavLink>
          </li>
        </ul>

        <div className="nav-status">
          <span className="system-pill">
            <span className="pulse-dot"></span> System Online
          </span>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
