import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';
import API_BASE_URL from '../config/api';
const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    inventoryItems: 0,
    totalProfit: 0,
    inventoryValue: 0
  });

  const safeToLocaleString = (value) => {
    const numValue = value ?? 0;
    return numValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/dashboard/stats`);
      // Ensure all values are numbers, not null
      setStats({
        totalSales: response.data.totalSales ?? 0,
        inventoryItems: response.data.inventoryItems ?? 0,
        totalProfit: response.data.totalProfit ?? 0,
        inventoryValue: response.data.inventoryValue ?? 0
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome to your Crystal Vault </p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon sales-icon">💰</div>
          <div className="stat-content">
            <h3>Total Sales</h3>
            <div className="stat-value">₹{safeToLocaleString(stats.totalSales)}</div>
            <div className="stat-label">{stats.totalSales === 0 ? 'No sales yet' : 'Total revenue'}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon inventory-icon">💎</div>
          <div className="stat-content">
            <h3>Inventory Items</h3>
            <div className="stat-value">{stats.inventoryItems}</div>
            <div className="stat-label">{stats.inventoryItems === 0 ? '0 unique items' : `${stats.inventoryItems} unique items`}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon profit-icon">📈</div>
          <div className="stat-content">
            <h3>Total Profit</h3>
            <div className="stat-value">₹{safeToLocaleString(stats.totalProfit)}</div>
            <div className="stat-label">Net profit earned</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon value-icon">🏦</div>
          <div className="stat-content">
            <h3>Inventory Value</h3>
            <div className="stat-value">₹{safeToLocaleString(stats.inventoryValue)}</div>
            <div className="stat-label">Current stock value</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

