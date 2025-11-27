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
  const printWindow = window.open("", "_blank");
  const date = new Date(invoice.date || invoice.createdAt || new Date());
  const formattedDate = date.toLocaleDateString("en-GB");
  const items = invoice.items || [];

  const totalQty = items.reduce((s, i) => s + (i.quantity || 0), 0);
  const totalCT = items.reduce((s, i) => s + ((i.weight || 0) * (i.quantity || 0)), 0);

  const taxable = invoice.subtotal || 0;
  const taxTotal = invoice.taxAmount || 0;
  const total = invoice.grandTotal || invoice.totalAmount || 0;

  const formatCurrency = (value = 0) =>
    `₹${Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  printWindow.document.write(`
    <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>

        <style>
          body {
            font-family: "Segoe UI", Arial, sans-serif;
            padding: 35px 50px;
            color: #000;
          }

          table {
            width:100%;
            border-collapse: collapse;
          }

          th, td {
            border:2px solid #000;
            padding:7px 8px;
            font-size:13px;
          }

          th {
            background:#f6f7fb;
            font-weight:600;
          }

          .header-title {
            text-align:center;
            font-size:28px;
            font-weight:bold;
            margin-bottom:10px;
          }

          .logo {
            text-align:center;
            font-size:30px;
            margin-bottom:4px;
          }

          @media print {
            body { margin:0; }
          }
        </style>
      </head>

      <body>

        <div class="logo">💎</div>
        <div class="header-title">Crystal Vault</div>

        <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
          <div>
            <strong>Bill To:</strong><br>
            ${invoice.customerName}
          </div>
          <div style="text-align:right;">
            <strong>Invoice #:</strong> ${invoice.invoiceNumber}<br>
            <strong>Date:</strong> ${formattedDate}
          </div>
        </div>

        <!-- ITEMS TABLE -->
        <table>
          <thead>
            <tr>
              <th>Qty</th>
              <th>Description</th>
              <th>CT</th>
              <th>Net Wt</th>
              <th>Diamond per ct</th>
              <th>Gr Wt</th>
              <th>Fine gold</th>
              <th>Labour</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            ${items.map((item) => {
              const qty = item.quantity || 0;
              const ct = qty * (item.weight || 0);
              const totalVal = item.totalAmount || item.total || 0;

              return `
                <tr>
                  <td>${qty}</td>
                  <td>${item.name || ""}</td>
                  <td>${ct.toFixed(2)}</td>
                  <td>${(item.netWeight || 0).toFixed(2)}</td>
                  <td>${(item.diamondPerCarat || 0).toFixed(2)}</td>
                  <td>${(item.grossWeight || 0).toFixed(2)}</td>
                  <td>${(item.fineGold || 0).toFixed(2)}</td>
                  <td>${(item.labourPerGram || 0).toFixed(2)}</td>
                  <td>${formatCurrency(totalVal)}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>

        <!-- SUMMARY SECTION -->
        <table style="margin-top:20px; border-collapse: collapse;">

          <!-- ROW 1 -->
          <tr>
            <td><strong>Total Quantity:</strong> ${totalQty}</td>
            <td><strong>Total CT:</strong> ${totalCT.toFixed(2)}</td>
            <td><strong>Total Taxable:</strong></td>

            <!-- TOTAL TAXABLE VALUE -->
            <td style="border-left:2px solid #000; border-right:2px solid #000; text-align:right;">
              ${formatCurrency(taxable)}
            </td>
          </tr>

          <!-- ROW 2 -->
          <tr>
            <td><strong>Payment Method:</strong> N/A</td>
            <td><strong>Payment Amount:</strong> N/A</td>
            <td><strong>Total Non-Taxable:</strong></td>

            <!-- TOTAL NON TAXABLE VALUE -->
            <td style="border-left:2px solid #000; border-right:2px solid #000; text-align:right;">
              ${formatCurrency(0)}
            </td>
          </tr>

          <!-- BLANK BOX + RIGHT COLUMN START -->
          <tr>

            <!-- Blank box (LEFT SIDE) -->
            <td colspan="3" rowspan="4"
              style="
                height:150px;
                border-left:2px solid #000;
                border-right:2px solid #000;
                border-bottom:none;
              ">
            </td>

            <!-- RIGHT: TAX TOTAL -->
            <td style="border-left:2px solid #000; border-right:2px solid #000;">
              <strong>Tax Total:</strong>
              <span style="float:right;">${formatCurrency(taxTotal)}</span>
            </td>
          </tr>

          <!-- SHIPPING -->
          <tr>
            <td style="border-left:2px solid #000; border-right:2px solid #000;">
              <strong>Shipping:</strong>
              <span style="float:right;">${formatCurrency(0)}</span>
            </td>
          </tr>

          <!-- TOTAL -->
          <tr>
            <td style="border-left:2px solid #000; border-right:2px solid #000;">
              <strong>Total:</strong>
              <span style="float:right;">${formatCurrency(total)}</span>
            </td>
          </tr>

          <!-- PAID -->
          <tr>
            <td style="border-left:2px solid #000; border-right:2px solid #000;">
              <strong>Paid:</strong>
              <span style="float:right;">${formatCurrency(0)}</span>
            </td>
          </tr>

          <!-- BALANCE FINAL ROW -->
          <tr>
            <td colspan="3" style="border-left:2px solid #000; border-right:none;"></td>

            <td style="
              border-left:2px solid #000;
              border-right:2px solid #000;
              border-bottom:2px solid #000;
              font-weight:bold;">
              <strong>Balance:</strong>
              <span style="float:right;">${formatCurrency(total)}</span>
            </td>
          </tr>

        </table>

        <!-- FOOTER -->
        <div style="
          border:2px solid #000;
          margin-top:22px;
          padding:10px;
          text-align:center;">
          Thank you for your business!
        </div>

      </body>
    </html>
  `);

  printWindow.document.close();
  setTimeout(() => printWindow.print(), 200);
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

