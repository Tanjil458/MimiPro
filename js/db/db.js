/**
 * Database Module (db.js)
 * Initializes and manages IndexedDB for the MimiPro application
 * 
 * This file:
 * - Opens the IndexedDB database named "CreditAppDB"
 * - Creates object stores (tables) for customers and products
 * - Handles database upgrade and initialization
 */

// Global database reference - holds the open database connection
let db = null;

/**
 * Initialize the IndexedDB database
 * Creates the database and object stores if they don't exist
 * Called once when the application starts
 */
function initDB() {
  // Request to open database named "CreditAppDB" with version 1
  const request = indexedDB.open("CreditAppDB", 1);

  /**
   * Triggered when database needs to be upgraded (first time or version change)
   * Sets up the database structure with object stores
   */
  request.onupgradeneeded = function (event) {
    db = event.target.result;

    // Create "customers" object store (table) with "id" as primary key
    db.createObjectStore("customers", { keyPath: "id" });
    
    // Create "products" object store (table) with "id" as primary key
    db.createObjectStore("products", { keyPath: "id" });
    
    // Create "transactions" object store (table) with "id" as primary key
    // Stores all deliveries and payments linked to customers
    db.createObjectStore("transactions", { keyPath: "id" });

    console.log("Database structure created");
  };

  /**
   * Triggered when database opens successfully
   * Database is now ready to use
   */
  request.onsuccess = function (event) {
    db = event.target.result;
    console.log("Database opened successfully");
  };

  /**
   * Triggered if database fails to open
   * Logs error for debugging
   */
  request.onerror = function () {
    console.error("Database failed to open");
  };
}
