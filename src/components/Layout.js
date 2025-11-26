import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">💎</div>
          <h2>Crystal vault</h2>
        </div>
        <nav className="sidebar-nav">
          <Link
            to="/dashboard"
            className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
          >
            <span className="nav-icon">📊</span>
            <span>Dashboard</span>
          </Link>
          <Link
            to="/inventory"
            className={`nav-item ${isActive('/inventory') ? 'active' : ''}`}
          >
            <span className="nav-icon">📦</span>
            <span>Inventory</span>
          </Link>
          <Link
            to="/billing"
            className={`nav-item ${isActive('/billing') ? 'active' : ''}`}
          >
            <span className="nav-icon">📄</span>
            <span>Billing</span>
          </Link>
          <Link
            to="/profit-loss"
            className={`nav-item ${isActive('/profit-loss') ? 'active' : ''}`}
          >
            <span className="nav-icon">📈</span>
            <span>Profit & Loss</span>
          </Link>
        </nav>
      </aside>
      <div className="main-content">
        <header className="header">
          <div className="breadcrumb">
            &gt;&gt; {location.pathname}
          </div>
          <div className="header-greeting">
            {user?.name ? `Hello ${user.name}` : 'Hello'}
          </div>
          <div className="header-actions">
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <div className="content-area">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;

