import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ProfitLoss.css';
import API_BASE_URL from '../config/api';
const ProfitLoss = () => {
  const [data, setData] = useState({
    totalRevenue: 0,
    totalProfit: 0,
    totalCost: 0,
    profitMargin: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/profit-loss`);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching profit & loss data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  return (
    <div className="profit-loss">
      <div className="page-header">
        <div>
          <h1>Profit & Loss Report</h1>
          <p>Analyze your business performance</p>
        </div>
        <button className="time-filter-btn">All Time</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <div className="stat-value">₹{data.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Total transactions</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>Total Profit</h3>
            <div className="stat-value">₹{data.totalProfit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Net earnings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✈️</div>
          <div className="stat-content">
            <h3>Total Cost</h3>
            <div className="stat-value">₹{data.totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Purchase costs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Profit Margin</h3>
            <div className="stat-value">{data.profitMargin.toFixed(1)}%</div>
            <div className="stat-label">Average margin</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Revenue vs Profit Trend</h3>
          <p className="chart-subtitle">Monthly comparison of sales and profit</p>
          <div className="chart-placeholder">
            <p>No data available</p>
          </div>
        </div>
        <div className="chart-card">
          <h3>Revenue by Category</h3>
          <p className="chart-subtitle">Sales distribution across categories</p>
          <div className="chart-placeholder">
            <p>No data available</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfitLoss;

