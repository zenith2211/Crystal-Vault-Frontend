import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Billing.css';
import API_BASE_URL from '../config/api';
const Billing = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    customerName: 'Walk-in Customer',
    items: []
  });
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalSales: 0,
    avgInvoiceValue: 0
  });

  useEffect(() => {
    fetchInvoices();
    fetchInventoryItems();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [invoices]);

  const fetchInvoices = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/billing`);
      setInvoices(response.data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventoryItems = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/inventory`);
      setInventoryItems(response.data.filter(item => item.quantity > 0));
    } catch (error) {
      console.error('Error fetching inventory items:', error);
    }
  };

  const calculateStats = () => {
    const totalInvoices = invoices.length;
    const totalSales = invoices.reduce((sum, inv) => sum + (inv.grandTotal || inv.totalAmount || 0), 0);
    const avgInvoiceValue = totalInvoices > 0 ? totalSales / totalInvoices : 0;
    setStats({ totalInvoices, totalSales, avgInvoiceValue });
  };

  const handleAddItem = () => {
    setInvoiceForm({
      ...invoiceForm,
      items: [...invoiceForm.items, { itemId: '', quantity: 1 }]
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceForm.items];
    newItems[index][field] = value;
    setInvoiceForm({ ...invoiceForm, items: newItems });
  };

  const handleRemoveItem = (index) => {
    const newItems = invoiceForm.items.filter((_, i) => i !== index);
    setInvoiceForm({ ...invoiceForm, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/billing`, invoiceForm);
      setShowModal(false);
      setInvoiceForm({
        customerName: 'Walk-in Customer',
        items: []
      });
      fetchInvoices();
      fetchInventoryItems();
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert(error.response?.data?.message || 'Error creating invoice. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await axios.delete(`${API_BASE_URL}/api/billing/${id}`);
        fetchInvoices();
        fetchInventoryItems();
      } catch (error) {
        console.error('Error deleting invoice:', error);
        alert('Error deleting invoice. Please try again.');
      }
    }
  };

  const handlePrint = (invoice) => {
    const printWindow = window.open('', '_blank');
    const date = new Date(invoice.date || invoice.createdAt || new Date());
    const formattedDate = date.toLocaleDateString('en-GB');
    
    // Calculate totals
    const totalQuantity = (invoice.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
    const totalCT = (invoice.items || []).reduce((sum, item) => {
      const weight = item.weight || 0;
      const qty = item.quantity || 0;
      return sum + (weight * qty);
    }, 0);
    const totalTaxable = invoice.subtotal || 0;
    const totalNonTaxable = 0;
    const taxTotal = invoice.taxAmount || 0;
    const shipping = 0;
    const total = invoice.grandTotal || invoice.totalAmount || 0;
    const paid = 0;
    const balance = total - paid;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice ${invoice.invoiceNumber}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              color: #000;
              background: white;
            }
            .invoice-header {
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
            }
            .invoice-header-left {
              flex: 1;
            }
            .invoice-header-right {
              text-align: right;
            }
            .invoice-header h2 {
              font-size: 24px;
              margin-bottom: 20px;
            }
            .invoice-header p {
              margin: 5px 0;
              font-size: 14px;
            }
            .invoice-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            .invoice-table th,
            .invoice-table td {
              border: 1px solid #000;
              padding: 10px;
              text-align: left;
              font-size: 12px;
            }
            .invoice-table th {
              background-color: #f0f0f0;
              font-weight: bold;
            }
            .invoice-table td {
              text-align: center;
            }
            .invoice-table td:first-child,
            .invoice-table td:nth-child(2) {
              text-align: left;
            }
            .invoice-summary {
              display: flex;
              justify-content: space-between;
              margin-bottom: 30px;
            }
            .summary-left,
            .summary-right {
              width: 48%;
            }
            .summary-section {
              border: 1px solid #000;
              padding: 15px;
            }
            .summary-section h3 {
              margin-bottom: 15px;
              font-size: 16px;
            }
            .summary-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              font-size: 14px;
            }
            .summary-row:last-child {
              margin-bottom: 0;
            }
            .summary-row.total {
              font-weight: bold;
              font-size: 16px;
              margin-top: 10px;
              padding-top: 10px;
              border-top: 2px solid #000;
            }
            .invoice-footer {
              text-align: center;
              margin-top: 40px;
              font-size: 14px;
            }
            @media print {
              body {
                padding: 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-header">
            <div class="invoice-header-left">
              <h2>Bill To: ${invoice.customerName || 'Walk-in Customer'}</h2>
            </div>
            <div class="invoice-header-right">
              <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
              <p><strong>Date:</strong> ${formattedDate}</p>
            </div>
          </div>

          <table class="invoice-table">
            <thead>
              <tr>
                <th>Qty</th>
                <th>Description</th>
                <th>CT</th>
                <th>Gross W</th>
                <th>Diamond per ct</th>
                <th>Fine gold</th>
                <th>Labour per gm</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${(invoice.items || []).map(item => {
                const weight = item.weight || 0;
                const qty = item.quantity || 0;
                const itemCT = weight * qty;
                const itemTotal = item.total || item.totalAmount || ((item.price || item.sellingPrice || 0) * qty);
                return `
                  <tr>
                    <td>${qty}</td>
                    <td>${item.name || ''}</td>
                    <td>${itemCT.toFixed(2)}</td>
                    <td>${(item.grossWeight || 0).toFixed(2)}</td>
                    <td>${(item.diamondPerCarat || 0).toFixed(2)}</td>
                    <td>${(item.fineGold || 0).toFixed(2)}</td>
                    <td>${(item.labourPerGram || 0).toFixed(2)}</td>
                    <td>₹${itemTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>

          <div class="invoice-summary">
            <div class="summary-left">
              <div class="summary-section">
                <h3>Summary</h3>
                <div class="summary-row">
                  <span>Total Quantity:</span>
                  <span>${totalQuantity}</span>
                </div>
                <div class="summary-row">
                  <span>Total CT:</span>
                  <span>${totalCT.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                  <span>Payment Method:</span>
                  <span>N/A</span>
                </div>
                <div class="summary-row">
                  <span>Payment Amount:</span>
                  <span>N/A</span>
                </div>
              </div>
            </div>
            <div class="summary-right">
              <div class="summary-section">
                <h3>Financial Summary</h3>
                <div class="summary-row">
                  <span>Total Taxable:</span>
                  <span>₹${totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div class="summary-row">
                  <span>Total Non-Taxable:</span>
                  <span>₹${totalNonTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div class="summary-row">
                  <span>Tax Total:</span>
                  <span>₹${taxTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div class="summary-row">
                  <span>Shipping:</span>
                  <span>₹${shipping.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div class="summary-row total">
                  <span>Total:</span>
                  <span>₹${total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div class="summary-row">
                  <span>Paid:</span>
                  <span>₹${paid.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div class="summary-row">
                  <span>Balance:</span>
                  <span>₹${balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="invoice-footer">
            <p>Thank you for your business!</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const filteredInvoices = invoices.filter(invoice =>
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  };

  return (
    <div className="billing">
      <div className="page-header">
        <h1>Billing & Invoices</h1>
        <p>Create and manage customer invoices</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-content">
            <h3>Total Invoices</h3>
            <div className="stat-value">{stats.totalInvoices}</div>
            <div className="stat-label">All time</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Sales</h3>
            <div className="stat-value">₹{stats.totalSales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Revenue generated</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Avg Invoice Value</h3>
            <div className="stat-value">₹{stats.avgInvoiceValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Per transaction</div>
          </div>
        </div>
      </div>

      <div className="invoices-section">
        <div className="section-header">
          <h2>Invoice History</h2>
          <div className="section-actions">
            <input
              type="text"
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button className="add-button" onClick={() => navigate('/billing/create')}>
              Create Invoice
            </button>
          </div>
        </div>

        <div className="table-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
          ) : filteredInvoices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
              No invoices found. Create your first invoice to get started.
            </div>
          ) : (
            <table className="invoices-table">
              <thead>
                <tr>
                  <th>INVOICE #</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>TOTAL AMOUNT</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map(invoice => (
                  <tr key={invoice._id}>
                    <td>{invoice.invoiceNumber}</td>
                    <td>{invoice.customerName}</td>
                    <td>{formatDate(invoice.date)}</td>
                    <td>₹{(invoice.grandTotal || invoice.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td>
                      <button className="print-btn" onClick={() => handlePrint(invoice)}>Print</button>
                      <button className="delete-btn" onClick={() => handleDelete(invoice._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Create Invoice</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={invoiceForm.customerName}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, customerName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Items</label>
                {invoiceForm.items.map((item, index) => (
                  <div key={index} className="invoice-item-row">
                    <select
                      value={item.itemId}
                      onChange={(e) => handleItemChange(index, 'itemId', e.target.value)}
                      required
                    >
                      <option value="">Select Item</option>
                      {inventoryItems.map(invItem => (
                        <option key={invItem._id} value={invItem._id}>
                          {invItem.name} (Available: {invItem.quantity})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                      required
                      placeholder="Qty"
                    />
                    <button type="button" onClick={() => handleRemoveItem(index)} className="remove-item-btn">
                      Remove
                    </button>
                  </div>
                ))}
                <button type="button" onClick={handleAddItem} className="add-item-btn">
                  + Add Item
                </button>
              </div>
              {invoiceForm.items.length === 0 && (
                <p style={{ color: '#e74c3c', fontSize: '14px' }}>Please add at least one item</p>
              )}
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={invoiceForm.items.length === 0}>
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;

