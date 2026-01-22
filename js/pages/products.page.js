/**
 * Products Page Module (products.page.js)
 * Displays the products UI screen with list, search, add, edit, delete
 * Matches the design shown in the mockup
 */

/**
 * Render the complete Products page
 * Called when user clicks Products nav item
 * Shows: header, search, add button, product list
 */
function renderProductsPage() {
  // Start with HTML structure
  const pageHTML = `
    <div class="products-container">
      <!-- Header with title and add button -->
      <div class="products-header">
        <h2>Products</h2>
        <button class="btn-add" onclick="openAddProductModal()">
          <span>+</span>
        </button>
      </div>

      <!-- Search bar -->
      <div class="search-bar">
        <input 
          type="text" 
          id="search-input" 
          placeholder="Search products..." 
          onkeyup="filterProducts()"
        >
      </div>

      <!-- Product list container -->
      <div id="product-list" class="product-list"></div>
    </div>

    <!-- Add Product Modal -->
    <div id="product-modal" class="modal-overlay">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">Add New Product</h3>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Product Name</label>
            <input type="text" id="product-name-input" class="form-input" placeholder="Enter product name">
          </div>
          <div class="form-group">
            <label class="form-label">Price (Taka)</label>
            <input type="number" id="product-price-input" class="form-input" placeholder="Enter product price">
          </div>
          <div class="form-group">
            <label class="form-label">Quantity/Unit</label>
            <input type="number" id="product-quantity-input" class="form-input" placeholder="e.g., 5">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" onclick="closeAddProductModal()">Cancel</button>
          <button class="btn-save" onclick="saveNewProduct()">Save Product</button>
        </div>
      </div>
    </div>
  `;

  showPage(pageHTML);

  // Load products from database and display them
  getAllProducts(displayProducts);
}

/**
 * Open the add product modal
 */
function openAddProductModal() {
  const modal = document.getElementById('product-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

/**
 * Close the add product modal
 */
function closeAddProductModal() {
  const modal = document.getElementById('product-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Save new product from modal form
 */
function saveNewProduct() {
  const nameInput = document.getElementById('product-name-input');
  const priceInput = document.getElementById('product-price-input');
  const quantityInput = document.getElementById('product-quantity-input');

  const name = nameInput.value.trim();
  const price = parseFloat(priceInput.value);
  const quantity = quantityInput.value.trim();

  if (!name) {
    alert('Please enter product name');
    return;
  }

  if (!price || price <= 0) {
    alert('Please enter valid price');
    return;
  }

  // Create product object
  const newProduct = {
    id: Date.now(),
    name: name,
    price: price,
    quantity: quantity
  };

  // Add to database
  addProduct(newProduct);

  // Close modal
  closeAddProductModal();

  // Refresh page
  setTimeout(() => {
    renderProductsPage();
  }, 500);
}

/**
 * Display products as cards in the list
 * Each card shows: name, price, quantity/unit info, edit/delete buttons
 * @param {Array} products - Array of product objects from database
 */
function displayProducts(products) {
  const listDiv = document.getElementById("product-list");
  
  // Clear existing products
  listDiv.innerHTML = "";

  // If no products, show empty state
  if (products.length === 0) {
    listDiv.innerHTML = `
      <div class="empty-state">
        <p>No products yet. Add one to get started!</p>
      </div>
    `;
    return;
  }

  // Create a card for each product
  products.forEach(p => {
    const card = document.createElement("div");
    card.classList.add("product-card");
    card.innerHTML = `
      <!-- Product icon placeholder -->
      <div class="product-icon">📦</div>
      
      <!-- Product details -->
      <div class="product-details">
        <h4 class="product-name">${p.name || "Unknown Product"}</h4>
        <p class="product-info">${p.quantity || "0"} PCS/CTN • ৳${p.price || "0"}/PC</p>
      </div>

      <!-- Action buttons -->
      <div class="product-actions">
        <!-- Edit button -->
        <button 
          class="btn-icon btn-edit" 
          onclick="editProduct(${p.id})"
          title="Edit product"
        >
          ✎
        </button>
        
        <!-- Delete button -->
        <button 
          class="btn-icon btn-delete" 
          onclick="deleteProductUI(${p.id})"
          title="Delete product"
        >
          🗑
        </button>
      </div>
    `;
    listDiv.appendChild(card);
  });

  // Store products globally for filtering
  window.allProducts = products;
}

/**
 * Show form to add a new product
 * Opens input dialog for product name and price
 */
function showAddProductForm() {
  // This function is now replaced by modal - kept for backward compatibility
  openAddProductModal();
}

/**
 * Edit an existing product
 * Gets product details and allows user to update them
 * @param {Number} id - Product ID to edit
 */
function editProduct(id) {
  // Find the product from stored list
  const product = window.allProducts.find(p => p.id === id);
  
  if (!product) {
    alert("Product not found");
    return;
  }

  // Prompt user for new values
  const newName = prompt("Edit product name:", product.name);
  if (newName === null) return; // User cancelled

  const newPrice = prompt("Edit product price:", product.price);
  if (newPrice === null) return; // User cancelled

  const newQuantity = prompt("Edit quantity:", product.quantity);
  if (newQuantity === null) return; // User cancelled

  // Update product object
  const updatedProduct = {
    id: product.id,
    name: newName,
    price: parseFloat(newPrice),
    quantity: newQuantity
  };

  // Save to database
  updateProduct(updatedProduct);

  // Refresh the page
  setTimeout(() => {
    renderProductsPage();
  }, 500);
}

/**
 * Delete a product from the database and UI
 * Shows confirmation before deleting
 * @param {Number} id - Product ID to delete
 */
function deleteProductUI(id) {
  // Confirm before deleting
  const confirm_delete = confirm("Are you sure you want to delete this product?");
  if (!confirm_delete) return;

  // Delete from database
  deleteProduct(id);

  // Refresh the page
  setTimeout(() => {
    renderProductsPage();
  }, 500);
}

/**
 * Filter/search products by name
 * Called when user types in search box
 * Shows only products that match search term
 */
function filterProducts() {
  const searchInput = document.getElementById("search-input");
  const searchTerm = searchInput.value.toLowerCase();
  
  // Filter products based on search term
  const filtered = window.allProducts.filter(p => 
    p.name.toLowerCase().includes(searchTerm)
  );

  // Display filtered results
  displayProducts(filtered);
}
