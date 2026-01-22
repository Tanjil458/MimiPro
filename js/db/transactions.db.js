/**
 * Transactions Database Module (transactions.db.js)
 * Handles all CRUD operations for transactions (deliveries & payments)
 * 
 * Transactions are IMMUTABLE - cannot be edited, only added or deleted
 * Types: "delivery" or "payment"
 */

/**
 * Add a new transaction (delivery or payment)
 * @param {Object} transaction - Transaction object with customerId, type, amount, date, notes
 * 
 * Example: addTransaction({ 
 *   id: 1, 
 *   customerId: 1, 
 *   type: "delivery", 
 *   amount: 5000,
 *   date: "2024-01-22",
 *   notes: "5 lt oil" 
 * })
 */
function addTransaction(transaction) {
  // Set transaction ID as timestamp if not provided
  if (!transaction.id) {
    transaction.id = Date.now();
  }

  const tx = db.transaction("transactions", "readwrite");
  const store = tx.objectStore("transactions");
  
  // Add timestamp for when transaction was recorded
  transaction.recordedDate = new Date().toISOString();
  
  store.add(transaction);

  tx.oncomplete = () => {
    console.log("Transaction added: " + transaction.type + " - ৳" + transaction.amount);
  };
  tx.onerror = (e) => console.error("Error adding transaction", e);
}

/**
 * Get all transactions (optionally filtered by customer)
 * @param {Function} callback - Called with transactions array
 * @param {Number} customerId - (Optional) Get transactions only for this customer
 */
function getAllTransactions(callback, customerId = null) {
  const tx = db.transaction("transactions", "readonly");
  const store = tx.objectStore("transactions");
  const request = store.getAll();

  request.onsuccess = () => {
    let transactions = request.result;
    
    // Filter by customer if specified
    if (customerId) {
      transactions = transactions.filter(t => t.customerId === customerId);
    }
    
    // Sort by date (newest first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    callback(transactions);
  };
  
  request.onerror = (e) => console.error("Error fetching transactions", e);
}

/**
 * Get a single transaction by ID
 * @param {Number} id - Transaction ID
 * @param {Function} callback - Called with transaction object
 */
function getTransactionById(id, callback) {
  const tx = db.transaction("transactions", "readonly");
  const store = tx.objectStore("transactions");
  const request = store.get(id);

  request.onsuccess = () => callback(request.result);
  request.onerror = (e) => console.error("Error fetching transaction", e);
}

/**
 * Get delivery total for a customer
 * @param {Number} customerId - Customer ID
 * @param {Function} callback - Called with total amount
 */
function getCustomerDeliveryTotal(customerId, callback) {
  getAllTransactions((transactions) => {
    const deliveries = transactions.filter(
      t => t.customerId === customerId && t.type === "delivery"
    );
    
    const total = deliveries.reduce((sum, t) => sum + t.amount, 0);
    callback(total);
  });
}

/**
 * Get payment total for a customer
 * @param {Number} customerId - Customer ID
 * @param {Function} callback - Called with total amount
 */
function getCustomerPaymentTotal(customerId, callback) {
  getAllTransactions((transactions) => {
    const payments = transactions.filter(
      t => t.customerId === customerId && t.type === "payment"
    );
    
    const total = payments.reduce((sum, t) => sum + t.amount, 0);
    callback(total);
  });
}

/**
 * Delete a transaction (can delete any transaction)
 * Note: Be careful with deletion - consider it irreversible in a real app
 * @param {Number} id - Transaction ID
 */
function deleteTransaction(id) {
  const tx = db.transaction("transactions", "readwrite");
  const store = tx.objectStore("transactions");
  store.delete(id);

  tx.oncomplete = () => console.log("Transaction deleted");
  tx.onerror = (e) => console.error("Error deleting transaction", e);
}

/**
 * Calculate balance for a customer
 * Balance = Total Deliveries - Total Payments
 * @param {Number} customerId - Customer ID
 * @param {Function} callback - Called with balance amount
 */
function calculateCustomerBalance(customerId, callback) {
  getAllTransactions((transactions) => {
    const customerTransactions = transactions.filter(t => t.customerId === customerId);
    
    let balance = 0;
    customerTransactions.forEach(t => {
      if (t.type === "delivery") {
        balance += t.amount;
      } else if (t.type === "payment") {
        balance -= t.amount;
      }
    });

    callback(balance);
  });
}

/**
 * Get balance color code based on amount
 * @param {Number} balance - Balance amount
 * @returns {String} - Color class: "balance-red", "balance-green", or "balance-orange"
 */
function getBalanceColor(balance) {
  if (balance === 0) return "balance-green"; // No debt
  if (balance > 0 && balance < 5000) return "balance-orange"; // Small debt
  if (balance >= 5000) return "balance-red"; // Large debt
  return "balance-green";
}
