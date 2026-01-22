/**
 * Customers Page Module (customers.page.js)
 * Displays list of customers with their current balance and credit status
 * 
 * Features:
 * - Search by customer name
 * - Color-coded balance (red/green/orange)
 * - Click to view ledger
 * - Add new customer button
 */

/**
 * Render the Customers list page
 * Shows all customers sorted by highest due first
 */
function renderCustomersPage() {
  const pageHTML = `
    <div class="customers-container">
      <!-- Header with title and add button -->
      <div class="customers-header">
        <h2>Customers</h2>
        <button class="btn-add" onclick="openAddCustomerModal()">
          <span>+</span>
        </button>
      </div>

      <!-- Search bar -->
      <div class="search-bar">
        <input 
          type="text" 
          id="search-input" 
          placeholder="Search customers..." 
          onkeyup="filterCustomers()"
        >
      </div>

      <!-- Customer list container -->
      <div id="customer-list" class="customer-list"></div>
    </div>

    <!-- Add Customer Modal -->
    <div id="customer-modal" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">Add New Customer</h3>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Customer Name *</label>
            <input type="text" id="customer-name-input" class="form-input" placeholder="Enter customer name">
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="tel" id="customer-phone-input" class="form-input" placeholder="Enter phone number">
          </div>
          <div class="form-group">
            <label class="form-label">Area/Location</label>
            <input type="text" id="customer-area-input" class="form-input" placeholder="Enter area or location">
          </div>
          <div class="form-group">
            <label class="form-label">Notes</label>
            <input type="text" id="customer-notes-input" class="form-input" placeholder="Enter any notes">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" onclick="closeAddCustomerModal()">Cancel</button>
          <button class="btn-save" onclick="saveNewCustomer()">Save Customer</button>
        </div>
      </div>
    </div>
  `;

  showPage(pageHTML);

  // Load customers from database and display them
  getAllCustomers(displayCustomers);
}

/**
 * Open the add customer modal
 */
function openAddCustomerModal() {
  const modal = document.getElementById('customer-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

/**
 * Close the add customer modal
 */
function closeAddCustomerModal() {
  const modal = document.getElementById('customer-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Save new customer from modal form
 */
function saveNewCustomer() {
  const nameInput = document.getElementById('customer-name-input');
  const phoneInput = document.getElementById('customer-phone-input');
  const areaInput = document.getElementById('customer-area-input');
  const notesInput = document.getElementById('customer-notes-input');

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const area = areaInput.value.trim();
  const notes = notesInput.value.trim();

  if (!name) {
    alert('Please enter customer name');
    return;
  }

  // Create customer object
  const newCustomer = {
    id: Date.now(),
    name: name,
    phone: phone,
    area: area,
    notes: notes,
    balance: 0
  };

  // Add to database
  addCustomer(newCustomer);

  // Close modal
  closeAddCustomerModal();

  // Refresh page
  setTimeout(() => {
    renderCustomersPage();
  }, 500);
}

/**
 * Display customers as list items
 * Each item shows: name, balance, status color
 * Click to open customer ledger
 * @param {Array} customers - Array of customer objects with calculated balances
 */
function displayCustomers(customers) {
  const listDiv = document.getElementById("customer-list");
  
  // Clear existing customers
  listDiv.innerHTML = "";

  // If no customers, show empty state
  if (customers.length === 0) {
    listDiv.innerHTML = `
      <div class="empty-state">
        <p>No customers yet. Add one to get started!</p>
      </div>
    `;
    return;
  }

  // Create a card for each customer
  customers.forEach(customer => {
    const balance = customer.balance || 0;
    const balanceColor = getBalanceColor(balance);
    
    const card = document.createElement("div");
    card.classList.add("customer-card");
    card.onclick = () => openCustomerLedger(customer.id);
    
    card.innerHTML = `
      <!-- Customer info section (clickable) -->
      <div class="customer-info">
        <!-- Customer name -->
        <h4 class="customer-name">${customer.name || "Unknown Customer"}</h4>
        
        <!-- Customer details -->
        <p class="customer-meta">
          ${customer.phone ? customer.phone : ""}
          ${customer.area ? " • " + customer.area : ""}
        </p>
      </div>

      <!-- Balance section -->
      <div class="balance-section ${balanceColor}">
        <span class="balance-label">Balance</span>
        <span class="balance-amount">৳${balance.toLocaleString()}</span>
      </div>

      <!-- Action buttons -->
      <div class="customer-actions">
        <!-- Edit button -->
        <button 
          class="btn-icon btn-edit" 
          onclick="event.stopPropagation(); editCustomer(${customer.id})"
          title="Edit customer"
        >
          ✎
        </button>
        
        <!-- Delete button -->
        <button 
          class="btn-icon btn-delete" 
          onclick="event.stopPropagation(); deleteCustomerUI(${customer.id})"
          title="Delete customer"
        >
          🗑
        </button>
      </div>
    `;
    listDiv.appendChild(card);
  });

  // Store customers globally for filtering
  window.allCustomers = customers;
}

/**
 * Show form to add a new customer
 * Prompts for: name, phone, area, notes
 */
function showAddCustomerForm() {
  // This function is now replaced by modal - kept for backward compatibility
  openAddCustomerModal();
}

/**
 * Edit an existing customer
 * Updates name, phone, area, notes
 * Cannot modify balance (calculated from transactions)
 * @param {Number} id - Customer ID
 */
function editCustomer(id) {
  // Find the customer
  const customer = window.allCustomers.find(c => c.id === id);
  
  if (!customer) {
    alert("Customer not found");
    return;
  }

  // Prompt for updated values
  const name = prompt("Edit customer name:", customer.name);
  if (name === null) return; // User cancelled

  const phone = prompt("Edit phone number:", customer.phone || "");
  if (phone === null) return;

  const area = prompt("Edit area/location:", customer.area || "");
  if (area === null) return;

  const notes = prompt("Edit notes:", customer.notes || "");
  if (notes === null) return;

  // Update customer object (keep ID and balance)
  const updatedCustomer = {
    ...customer,
    name: name,
    phone: phone,
    area: area,
    notes: notes
  };

  // Save to database
  updateCustomer(updatedCustomer);

  // Refresh the page
  setTimeout(() => {
    renderCustomersPage();
  }, 500);
}

/**
 * Delete a customer from database and UI
 * Shows confirmation before deleting
 * Cannot delete if customer has transactions
 * @param {Number} id - Customer ID
 */
function deleteCustomerUI(id) {
  // Confirm before deleting
  const confirm_delete = confirm("Are you sure you want to delete this customer?\n\n(Customers with transactions cannot be deleted)");
  if (!confirm_delete) return;

  // Try to delete from database
  deleteCustomer(id, (success) => {
    if (success) {
      console.log("Customer deleted successfully");
      renderCustomersPage();
    } else {
      alert("Cannot delete customer. This customer has existing transactions.");
    }
  });
}

/**
 * Filter/search customers by name
 * Called when user types in search box
 * @param {String} searchTerm - Optional search term (uses input value if not provided)
 */
function filterCustomers() {
  const searchInput = document.getElementById("search-input");
  const searchTerm = searchInput.value.toLowerCase();
  
  // Filter customers by name match
  const filtered = window.allCustomers.filter(c => 
    c.name.toLowerCase().includes(searchTerm)
  );

  // Display filtered results
  displayCustomers(filtered);
}

/**
 * Open the customer ledger for viewing transactions
 * Shows full transaction history and balance for one customer
 * @param {Number} customerId - Customer ID to view
 */
function openCustomerLedger(customerId) {
  renderCustomerLedger(customerId);
}
