/**
 * Customers Database Module (customers.db.js)
 * Handles all CRUD operations for customers in IndexedDB
 * 
 * Customers store: name, phone, area, notes, createdDate
 */

/**
 * Add a new customer to the database
 * @param {Object} customer - Customer object with name, phone, area, notes
 * 
 * Example: addCustomer({ id: 1, name: "Ahmed Khan", phone: "01700000000", area: "Dhaka", notes: "" })
 */
function addCustomer(customer) {
  const tx = db.transaction("customers", "readwrite");
  const store = tx.objectStore("customers");
  
  // Add timestamp for when customer was created
  customer.createdDate = new Date().toISOString();
  
  store.add(customer);

  tx.oncomplete = () => console.log("Customer added: " + customer.name);
  tx.onerror = (e) => console.error("Error adding customer", e);
}

/**
 * Get all customers from the database
 * @param {Function} callback - Function to call with the customers array
 * 
 * Example: getAllCustomers((customers) => { console.log(customers); })
 */
function getAllCustomers(callback) {
  const tx = db.transaction("customers", "readonly");
  const store = tx.objectStore("customers");
  const request = store.getAll();

  request.onsuccess = () => {
    const customers = request.result;
    
    // Calculate balance for each customer from transactions
    customers.forEach(customer => {
      getCustomerBalance(customer.id, (balance) => {
        customer.balance = balance;
      });
    });
    
    // Sort by balance (highest due first)
    customers.sort((a, b) => (b.balance || 0) - (a.balance || 0));
    
    callback(customers);
  };
  
  request.onerror = (e) => console.error("Error fetching customers", e);
}

/**
 * Get a single customer by ID
 * @param {Number} id - Customer ID
 * @param {Function} callback - Function to call with the customer object
 */
function getCustomerById(id, callback) {
  const tx = db.transaction("customers", "readonly");
  const store = tx.objectStore("customers");
  const request = store.get(id);

  request.onsuccess = () => callback(request.result);
  request.onerror = (e) => console.error("Error fetching customer", e);
}

/**
 * Update an existing customer
 * @param {Object} customer - Customer object with updated properties (must have id)
 */
function updateCustomer(customer) {
  const tx = db.transaction("customers", "readwrite");
  const store = tx.objectStore("customers");
  store.put(customer);

  tx.oncomplete = () => console.log("Customer updated: " + customer.name);
  tx.onerror = (e) => console.error("Error updating customer", e);
}

/**
 * Delete a customer (only if no transactions exist)
 * @param {Number} id - Customer ID
 * @param {Function} callback - Called with true if deleted, false if has transactions
 */
function deleteCustomer(id, callback) {
  // First check if customer has transactions
  getCustomerTransactions(id, (transactions) => {
    if (transactions.length > 0) {
      console.warn("Cannot delete customer with existing transactions");
      if (callback) callback(false);
      return;
    }

    // No transactions, safe to delete
    const tx = db.transaction("customers", "readwrite");
    const store = tx.objectStore("customers");
    store.delete(id);

    tx.oncomplete = () => {
      console.log("Customer deleted");
      if (callback) callback(true);
    };
    tx.onerror = (e) => {
      console.error("Error deleting customer", e);
      if (callback) callback(false);
    };
  });
}

/**
 * Get total balance for a customer
 * Balance = Total Deliveries - Total Payments
 * @param {Number} customerId - Customer ID
 * @param {Function} callback - Called with balance amount
 */
function getCustomerBalance(customerId, callback) {
  getCustomerTransactions(customerId, (transactions) => {
    let balance = 0;

    transactions.forEach(t => {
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
 * Get all transactions for a customer
 * @param {Number} customerId - Customer ID
 * @param {Function} callback - Called with transactions array
 */
function getCustomerTransactions(customerId, callback) {
  const tx = db.transaction("transactions", "readonly");
  const store = tx.objectStore("transactions");
  const request = store.getAll();

  request.onsuccess = () => {
    const allTransactions = request.result;
    
    // Filter transactions for this customer
    const customerTransactions = allTransactions.filter(t => t.customerId === customerId);
    
    // Sort by date (newest first)
    customerTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    callback(customerTransactions);
  };
  
  request.onerror = (e) => console.error("Error fetching transactions", e);
}
