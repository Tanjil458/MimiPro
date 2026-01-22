/**
 * MimiPro - Order Management Application
 * Main Application Entry Point
 * 
 * This file initializes and manages the entire application:
 * - Sets up the router for navigation
 * - Initializes UI components
 * - Manages event listeners
 * - Coordinates between different modules
 */

// Import Router class (loaded via HTML script tag)
// The router handles all page navigation and content switching

class App {
    constructor() {
        // Initialize the application when DOM is ready
        this.router = null;
        this.init();
    }

    /**
     * Initialize the application
     * Called when the page loads
     */
    init() {
        console.log('MimiPro Application Initializing...');
        
        try {
            // Initialize the database first (must be before router)
            initDB();
            
            // Initialize the router for page navigation
            this.router = new Router();
            
            // Setup profile button functionality
            this.setupProfileButton();
            
            // Setup keyboard shortcuts (optional)
            this.setupKeyboardShortcuts();
            
            console.log('MimiPro Application Ready!');
        } catch (error) {
            console.error('Error initializing app:', error);
        }
    }

    /**
     * Handle profile button click
     * Shows user profile or settings menu
     */
    setupProfileButton() {
        const profileBtn = document.querySelector('.profile-btn');
        
        if (profileBtn) {
            profileBtn.addEventListener('click', () => {
                console.log('Profile button clicked');
                // TODO: Implement profile menu or settings
            });
        }
    }

    /**
     * Setup keyboard shortcuts for quick navigation
     * Examples: Ctrl+1 for Orders, Ctrl+2 for Products, etc.
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Add keyboard shortcut logic here if needed
        });
    }

    /**
     * Get the router instance
     * @returns {Router} - The router object
     */
    getRouter() {
        return this.router;
    }
}

/**
 * Display content on the page
 * @param {string} content - HTML content to display
 */
function showPage(content) {
    const contentArea = document.querySelector('.content');
    if (contentArea) {
        contentArea.innerHTML = content;
    }
}

// Initialize the app when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize database
    initDB();
    
    // Create and initialize the app
    window.app = new App();
    
    // Load the default Orders page
    setTimeout(() => {
        showPage(`
            <h2>Orders</h2>
            <p>Orders page coming soon...</p>
        `);
    }, 500);
});
