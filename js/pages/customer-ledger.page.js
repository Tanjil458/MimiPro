/**
 * Customer Ledger Page Module (customer-ledger.page.js)
 * MOST IMPORTANT PAGE - Shows full credit history of one customer
 * 
 * Features:
 * - Customer name and current balance
 * - Full transaction history (sorted newest first)
 * - Transaction types: Delivery (+) or Payment (-)
 * - Add Delivery button
 * - Add Payment button
 * - Immutable transaction list
 */

// Global variable to track current customer being viewed
let currentCustomerId = null;

/**
 * Render the customer ledger page for a specific customer
 * Shows: customer info, balance, transaction history, action buttons
 * @param {Number} customerId - The customer ID to display
 */
function renderCustomerLedger(customerId) {
  currentCustomerId = customerId;
  
  // Get customer details
  getCustomerById(customerId, (customer) => {
    if (!customer) {
      alert("Customer not found");
      renderCustomersPage();
      return;
    }

    // Calculate current balance
    calculateCustomerBalance(customerId, (balance) => {
      const balanceColor = getBalanceColor(balance);

      // Build the ledger page HTML
      showPage(`
        <div class="ledger-container">
          <!-- Header with back button -->
          <div class="ledger-header">
            <button class="btn-back" onclick="renderCustomersPage()">← Back</button>
            <h2>${customer.name}</h2>
          </div>

          <!-- Balance display (prominent) -->
          <div class="balance-card ${balanceColor}">
            <span class="balance-label">Current Balance</span>
            <span class="balance-amount">৳${balance.toLocaleString()}</span>
          </div>

          <!-- Customer info summary -->
          <div class="customer-summary">
            ${customer.phone ? `<p><strong>Phone:</strong> ${customer.phone}</p>` : ""}
            ${customer.area ? `<p><strong>Area:</strong> ${customer.area}</p>` : ""}
            ${customer.notes ? `<p><strong>Notes:</strong> ${customer.notes}</p>` : ""}
          </div>

          <!-- Transaction history section -->
          <div class="transactions-section">
            <h3>Transaction History</h3>
            <div id="transaction-list" class="transaction-list"></div>
          </div>

          <!-- Action buttons (fixed at bottom) -->
          <div class="ledger-actions">
            <button class="btn-primary" onclick="showAddDeliveryForm(${customerId})">
              Add Delivery
            </button>
            <button class="btn-secondary" onclick="showAddPaymentForm(${customerId})">
              Add Payment
            </button>
          </div>
        </div>
      `);

      // Load and display transactions
      displayLedgerTransactions(customerId);
    });
  });
}

/**
 * Display all transactions for the customer in ledger format
 * Shows newest transactions first
 * @param {Number} customerId - Customer ID to get transactions for
 */
function displayLedgerTransactions(customerId) {
  getAllTransactions((transactions) => {
    const customerTransactions = transactions.filter(t => t.customerId === customerId);
    const listDiv = document.getElementById("transaction-list");
    
    // Clear existing transactions
    listDiv.innerHTML = "";

    // If no transactions, show empty state
    if (customerTransactions.length === 0) {
      listDiv.innerHTML = `
        <div class="empty-state">
          <p>No transactions yet.</p>
        </div>
      `;
      return;
    }

    // Display each transaction as a row
    customerTransactions.forEach(transaction => {
      const row = document.createElement("div");
      row.classList.add("transaction-row");
      row.classList.add(transaction.type === "delivery" ? "transaction-delivery" : "transaction-payment");
      
      // Format date
      const date = new Date(transaction.date).toLocaleDateString("en-BD");
      
      // Transaction type icon and label
      const typeIcon = transaction.type === "delivery" ? "📦" : "💳";
      const typeLabel = transaction.type === "delivery" ? "Delivery" : "Payment";
      
      // Amount display (+ for delivery, - for payment)
      const amountSign = transaction.type === "delivery" ? "+" : "-";
      const amountClass = transaction.type === "delivery" ? "amount-delivery" : "amount-payment";
      
      row.innerHTML = `
        <div class="transaction-date-type">
          <span class="transaction-icon">${typeIcon}</span>
          <div class="transaction-details">
            <span class="transaction-type">${typeLabel}</span>
            <span class="transaction-date">${date}</span>
            ${transaction.notes ? `<span class="transaction-notes">${transaction.notes}</span>` : ""}
          </div>
        </div>
        
        <div class="transaction-amount ${amountClass}">
          ${amountSign}৳${transaction.amount.toLocaleString()}
        </div>
        
        <button 
          class="btn-icon btn-delete-small" 
          onclick="deleteTransactionUI(${transaction.id})"
          title="Delete transaction"
        >
          ✕
        </button>
      `;
      
      listDiv.appendChild(row);
    });
  });
}

/**
 * Show form to add a new delivery
 * @param {Number} customerId - Customer ID
 */
function showAddDeliveryForm(customerId) {
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  
  const amount = prompt("Enter delivery amount (Taka):");
  if (!amount || isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  const date = prompt("Enter delivery date (YYYY-MM-DD):", today);
  if (!date) return;

  const notes = prompt("Enter notes (product details, etc.):", "");

  // Create transaction object
  const delivery = {
    id: Date.now(),
    customerId: customerId,
    type: "delivery",
    amount: parseFloat(amount),
    date: date,
    notes: notes || ""
  };

  // Add to database
  addTransaction(delivery);

  // Refresh ledger
  setTimeout(() => {
    displayLedgerTransactions(customerId);
    renderCustomerLedger(customerId);
  }, 500);
}

/**
 * Show form to add a new payment
 * @param {Number} customerId - Customer ID
 */
function showAddPaymentForm(customerId) {
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  
  const amount = prompt("Enter payment amount (Taka):");
  if (!amount || isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  const date = prompt("Enter payment date (YYYY-MM-DD):", today);
  if (!date) return;

  const notes = prompt("Enter notes (payment method, etc.):", "");

  // Create transaction object
  const payment = {
    id: Date.now(),
    customerId: customerId,
    type: "payment",
    amount: parseFloat(amount),
    date: date,
    notes: notes || ""
  };

  // Add to database
  addTransaction(payment);

  // Refresh ledger
  setTimeout(() => {
    displayLedgerTransactions(customerId);
    renderCustomerLedger(customerId);
  }, 500);
}

/**
 * Delete a transaction and update ledger
 * Transactions should be deleted carefully in a production app
 * @param {Number} transactionId - Transaction ID to delete
 */
function deleteTransactionUI(transactionId) {
  const confirm_delete = confirm("Are you sure you want to delete this transaction?\n\nThis action cannot be undone.");
  if (!confirm_delete) return;

  // Delete from database
  deleteTransaction(transactionId);

  // Refresh the ledger
  setTimeout(() => {
    displayLedgerTransactions(currentCustomerId);
    renderCustomerLedger(currentCustomerId);
  }, 500);
}
