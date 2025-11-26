import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Inventory.css';
import API_BASE_URL from '../config/api';
const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    weight: '',
    purity: '',
    purchasePrice: '',
    sellingPrice: '',
    quantity: ''
  });
  const [stats, setStats] = useState({
    totalItems: 0,
    totalValue: 0,
    lowStock: 0
  });

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [items]);

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/inventory`);
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => {
      const price = item.purchasePrice || 0;
      const qty = item.quantity || 0;
      return sum + (price * qty);
    }, 0);
    const lowStock = items.filter(item => (item.quantity || 0) < 5).length;
    setStats({ totalItems, totalValue, lowStock });
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare data - convert empty strings to null/undefined for optional fields
      const submitData = {
        name: formData.name,
        quantity: formData.quantity,
        category: formData.category || undefined,
        weight: formData.weight || undefined,
        purity: formData.purity || undefined,
        purchasePrice: formData.purchasePrice || undefined,
        sellingPrice: formData.sellingPrice || undefined
      };

      if (editingItem) {
        await axios.put(`${API_BASE_URL}/api/inventory/${editingItem._id}`, submitData);
      } else {
        await axios.post(`${API_BASE_URL}/api/inventory`, submitData);
      }
      setShowModal(false);
      setEditingItem(null);
      setFormData({
        name: '',
        category: '',
        weight: '',
        purity: '',
        purchasePrice: '',
        sellingPrice: '',
        quantity: ''
      });
      fetchItems();
    } catch (error) {
      console.error('Error saving item:', error);
      alert(error.response?.data?.message || 'Error saving item. Please try again.');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      category: item.category || '',
      weight: item.weight || '',
      purity: item.purity || '',
      purchasePrice: item.purchasePrice || '',
      sellingPrice: item.sellingPrice || '',
      quantity: item.quantity || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`${API_BASE_URL}/api/inventory/${id}`);
        fetchItems();
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Error deleting item. Please try again.');
      }
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="inventory">
      <div className="page-header">
        <h1>Inventory Management</h1>
        <p>Manage your diamond and jewelry inventory</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💎</div>
          <div className="stat-content">
            <h3>Total Items</h3>
            <div className="stat-value">{stats.totalItems}</div>
            <div className="stat-label">Unique items</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Value</h3>
            <div className="stat-value">₹{stats.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Current inventory value</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Low Stock</h3>
            <div className="stat-value">{stats.lowStock}</div>
            <div className="stat-label">Items below 5 units</div>
          </div>
        </div>
      </div>

      <div className="inventory-section">
        <div className="section-header">
          <h2>Inventory Items</h2>
          <div className="section-actions">
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button className="add-button" onClick={() => {
              setEditingItem(null);
              setFormData({
                name: '',
                category: '',
                weight: '',
                purity: '',
                purchasePrice: '',
                sellingPrice: '',
                quantity: ''
              });
              setShowModal(true);
            }}>
              Add New Item
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>NAME</th>
                <th>CATEGORY</th>
                <th>WEIGHT</th>
                <th>PURITY</th>
                <th>PURCHASE PRICE</th>
                <th>SELLING PRICE</th>
                <th>QUANTITY</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>Loading...</td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    No items found. Add your first item to get started.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => (
                  <tr key={item._id}>
                    <td>{item.name || '-'}</td>
                    <td>{item.category || '-'}</td>
                    <td>{item.weight ? `${item.weight} ct` : '-'}</td>
                    <td>{item.purity || '-'}</td>
                    <td>{item.purchasePrice ? `₹${item.purchasePrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}</td>
                    <td>{item.sellingPrice ? `₹${item.sellingPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}</td>
                    <td>{item.quantity || 0}</td>
                    <td>
                      <button className="edit-btn" onClick={() => handleEdit(item)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete(item._id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Name <span style={{ color: 'red' }}>*</span></label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Weight (ct)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Purity</label>
                  <input
                    type="text"
                    name="purity"
                    value={formData.purity}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Purchase Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="purchasePrice"
                    value={formData.purchasePrice}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Selling Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="sellingPrice"
                    value={formData.sellingPrice}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity <span style={{ color: 'red' }}>*</span></label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingItem ? 'Update Item' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;

