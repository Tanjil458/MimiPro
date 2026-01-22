/**
 * Products Database Module (products.db.js)
 * Handles all CRUD operations for products in IndexedDB
 * 
 * CRUD = Create, Read, Update, Delete
 * This file manages products offline storage
 */

/**
 * Add a new product to the database
 * @param {Object} product - Product object with properties like id, name, price, etc.
 * 
 * Example: addProduct({ id: 1, name: "Shoes", price: 5000 })
 */
function addProduct(product) {
  // Create a transaction for writing to the "products" store
  const tx = db.transaction("products", "readwrite");
  
  // Get reference to the products object store
  const store = tx.objectStore("products");
  
  // Add the product to the store
  store.add(product);

  // Transaction completed successfully
  tx.oncomplete = () => console.log("Product added");
  
  // Transaction failed
  tx.onerror = (e) => console.error("Error adding product", e);
}

/**
 * Get all products from the database
 * @param {Function} callback - Function to call with the products array
 * 
 * Example: getAllProducts((products) => { console.log(products); })
 */
function getAllProducts(callback) {
  // Create a read-only transaction
  const tx = db.transaction("products", "readonly");
  
  // Get reference to the products object store
  const store = tx.objectStore("products");
  
  // Request all products from the store
  const request = store.getAll();

  // When data is retrieved successfully, call the callback with results
  request.onsuccess = () => callback(request.result);
  
  // If retrieval fails, log the error
  request.onerror = (e) => console.error("Error fetching products", e);
}

/**
 * Update an existing product in the database
 * @param {Object} product - Product object with updated properties (must have id)
 * 
 * Note: put() replaces the entire object if id exists, otherwise creates new
 * Example: updateProduct({ id: 1, name: "Updated Shoes", price: 6000 })
 */
function updateProduct(product) {
  // Create a transaction for writing to the "products" store
  const tx = db.transaction("products", "readwrite");
  
  // Get reference to the products object store
  const store = tx.objectStore("products");
  
  // Put replaces the product if key exists, or adds it if it doesn't
  store.put(product);

  // Transaction completed successfully
  tx.oncomplete = () => console.log("Product updated");
  
  // Transaction failed
  tx.onerror = (e) => console.error("Error updating product", e);
}

/**
 * Delete a product from the database
 * @param {Number} id - The ID of the product to delete
 * 
 * Example: deleteProduct(1)
 */
function deleteProduct(id) {
  // Create a transaction for writing to the "products" store
  const tx = db.transaction("products", "readwrite");
  
  // Get reference to the products object store
  const store = tx.objectStore("products");
  
  // Delete the product with the given id
  store.delete(id);

  // Transaction completed successfully
  tx.oncomplete = () => console.log("Product deleted");
  
  // Transaction failed
  tx.onerror = (e) => console.error("Error deleting product", e);
}
