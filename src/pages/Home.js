import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      <header className="home-header">
        <div className="home-nav">
          <div className="home-logo">
            <span className="logo-icon">💎</span>
            <span>Crystal vault</span>
          </div>
          <div className="home-actions">
            <Link to="/login" className="home-btn login-btn">Login</Link>
            <Link to="/signup" className="home-btn signup-btn">Signup</Link>
          </div>
        </div>
      </header>
      <main className="home-main">
        <div className="home-hero">
          <h1 className="home-title">Diamond Inventory Management System</h1>
          <p className="home-subtitle">
            Professional solution for managing your diamond and jewelry inventory
          </p>
        </div>
        <div className="home-features">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Dashboard Analytics</h3>
            <p>
              Get real-time insights into your sales, inventory, and profit metrics
              with our comprehensive dashboard.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📦</div>
            <h3>Inventory Management</h3>
            <p>
              Efficiently track and manage your diamond inventory with detailed
              information about weight, purity, and pricing.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📄</div>
            <h3>Billing & Invoices</h3>
            <p>
              Create professional invoices, manage customer transactions, and
              track your sales history seamlessly.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Profit & Loss Reports</h3>
            <p>
              Analyze your business performance with detailed profit and loss
              reports and financial analytics.
            </p>
          </div>
        </div>
        <div className="home-cta">
          <h2>Ready to get started?</h2>
          <p>Sign up now to manage your diamond inventory professionally</p>
          <Link to="/signup" className="cta-button">Get Started</Link>
        </div>
        <p className="home-credit">
          <em>Made by Zenith & Harshvardhan</em>
        </p>
      </main>
    </div>
  );
};

export default Home;

