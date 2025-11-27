import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './CreateBill.css';
import API_BASE_URL from '../config/api';
const CreateBill = () => {
  const navigate = useNavigate();
  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventoryItems();
  }, []);

  const fetchInventoryItems = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/inventory`);
      setInventoryItems(response.data.filter(item => (item.quantity || 0) > 0));
    } catch (error) {
      console.error('Error fetching inventory items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (!selectedItemId) return;

    const selectedItem = inventoryItems.find(item => item._id === selectedItemId);
    if (!selectedItem) return;

    const newItem = {
      itemId: selectedItem._id,
      name: selectedItem.name || '',
      weight: selectedItem.weight || 0,
      sellingPrice: selectedItem.sellingPrice || 0,
      quantity: 1,
      // Keep these as empty strings so the inputs look empty instead of showing 0
      grossWeight: '',
      netWeight: '',
      labourPerGram: '',
      diamondPerCarat: '',
      fineGold: '',
      taxRate: ''
    };

    setItems([...items, newItem]);
    setSelectedItemId('');
  };

  const handleRemoveItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    if (field === 'quantity') {
      newItems[index][field] = Number(value) || 0;
    } else {
      // Store raw strings for other numeric fields so they can stay visually empty
      newItems[index][field] = value;
    }
    setItems(newItems);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const price = item.sellingPrice || 0;
      return sum + (price * (item.quantity || 1));
    }, 0);
  };

  const calculateTax = () => {
    return items.reduce((sum, item) => {
      const price = item.sellingPrice || 0;
      const qty = Number(item.quantity) || 1;
      const itemSubtotal = price * qty;
      const itemTaxRate = Number(item.taxRate) || 0;
      return sum + (itemSubtotal * itemTaxRate / 100);
    }, 0);
  };

  const calculateGrandTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (items.length === 0) {
      alert('Please add at least one item');
      return;
    }

    try {
      const invoiceData = {
        customerName: customerName || 'Walk-in Customer',
        items: items.map(item => ({
          itemId: item.itemId,
          quantity: Number(item.quantity) || 0,
          grossWeight: Number(item.grossWeight) || 0,
          netWeight: Number(item.netWeight) || 0,
          labourPerGram: Number(item.labourPerGram) || 0,
          diamondPerCarat: Number(item.diamondPerCarat) || 0,
          fineGold: Number(item.fineGold) || 0,
          taxRate: Number(item.taxRate) || 0
        }))
      };

      await axios.post(`${API_BASE_URL}/api/billing`, invoiceData);
      // Navigate back to billing page - it will refresh automatically
      navigate('/billing');
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert(error.response?.data?.message || 'Error creating invoice. Please try again.');
    }
  };

  const getItemDisplay = (item) => {
    const weight = item.weight ? `${item.weight}ct` : '';
    const totalPrice = (item.sellingPrice || 0) * (item.quantity || 1);
    const price = totalPrice > 0 ? `₹${totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '';
    return weight && price ? `${weight} - ${price}` : price || weight || '';
  };

  return (
    <div className="create-bill">
      <div className="create-bill-header">
        <button className="back-btn" onClick={() => navigate('/billing')}>
          &lt;-- Back
        </button>
        <h1>Create New Bill</h1>
      </div>

      <form onSubmit={handleSubmit} className="create-bill-form">
        <div className="form-section">
          <label className="section-label">Customer Name</label>
          <input
            type="text"
            className="customer-input"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Enter customer name"
          />
        </div>

        <div className="form-section">
          <h2 className="section-title">Items</h2>
          
          {items.map((item, index) => {
            const inventoryItem = inventoryItems.find(inv => inv._id === item.itemId);
            return (
              <div key={index} className="bill-item-card">
                <div className="item-header">
                  <div className="item-info">
                    <h3>{item.name}</h3>
                    <p className="item-details">{getItemDisplay(item)}</p>
                  </div>
                  <div className="item-quantity-control">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      className="quantity-input"
                    />
                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => handleRemoveItem(index)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="item-extra-fields">
                  <div className="field-group">
                    <label>Net Wt</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.netWeight}
                      placeholder="0"
                      onChange={(e) => handleItemChange(index, 'netWeight', e.target.value)}
                      className="no-spinner"
                    />
                  </div>
                  <div className="field-group">
                    <label>Diamond/ct</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.diamondPerCarat}
                      placeholder="0"
                      onChange={(e) => handleItemChange(index, 'diamondPerCarat', e.target.value)}
                      className="no-spinner"
                    />
                  </div>
                  <div className="field-group">
                    <label>Gross Weight</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.grossWeight}
                      placeholder="0"
                      onChange={(e) => handleItemChange(index, 'grossWeight', e.target.value)}
                      className="no-spinner"
                    />
                  </div>
                  <div className="field-group">
                    <label>Labour/gm</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.labourPerGram}
                      placeholder="0"
                      onChange={(e) => handleItemChange(index, 'labourPerGram', e.target.value)}
                      className="no-spinner"
                    />
                  </div>
                  <div className="field-group">
                    <label>Fine Gold</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.fineGold}
                      placeholder="0"
                      onChange={(e) => handleItemChange(index, 'fineGold', e.target.value)}
                      className="no-spinner"
                    />
                  </div>
                  <div className="field-group">
                    <label>Tax Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={item.taxRate}
                      placeholder="0"
                      onChange={(e) => handleItemChange(index, 'taxRate', e.target.value)}
                      className="no-spinner"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          <div className="add-item-section">
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="item-select"
            >
              <option value="">Select an item to add</option>
              {inventoryItems.map(item => (
                <option key={item._id} value={item._id}>
                  {item.name} {item.weight ? `(${item.weight}ct)` : ''} - ₹{item.sellingPrice ? item.sellingPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="add-item-btn"
              onClick={handleAddItem}
              disabled={!selectedItemId}
            >
              Add Item
            </button>
          </div>
        </div>

        <div className="billing-summary">
          <div className="summary-section">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{calculateSubtotal().toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="summary-row">
              <span>Tax:</span>
              <span>+ ₹{calculateTax().toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="summary-row grand-total">
              <span>Grand Total:</span>
              <span>₹{calculateGrandTotal().toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="save-invoice-btn">
            Save and Generate Invoice
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBill;

