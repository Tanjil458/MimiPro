/**
 * Router Module
 * Handles navigation and page routing for the MimiPro application
 * Manages switching between Orders, Products, Customers, and Report pages
 */

class Router {
    constructor() {
        // Initialize the router
        this.currentTab = 'orders';
        this.contentArea = document.querySelector('.content');
        this.setupEventListeners();
    }

    /**
     * Sets up click event listeners on all navigation items
     * Allows users to navigate between different pages
     */
    setupEventListeners() {
        const navItems = document.querySelectorAll('.nav-item');
        
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = item.getAttribute('data-tab');
                this.navigateTo(tab);
            });
        });
    }

    /**
     * Navigate to a specific page/tab
     * @param {string} tab - The tab name (orders, products, customers, report)
     */
    navigateTo(tab) {
        // Update current tab
        this.currentTab = tab;

        // Update active navigation item
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Load the appropriate page content
        this.loadPageContent(tab);
    }

    /**
     * Load content for the selected page
     * @param {string} page - The page to load
     */
    loadPageContent(page) {
        // Clear existing content
        this.contentArea.innerHTML = '';

        switch (page) {
            case 'orders':
                this.contentArea.innerHTML = '<h2>Orders</h2><p>Order management page</p>';
                break;
            case 'products':
                renderProductsPage();
                break;
            case 'customers':
                renderCustomersPage();
                break;
            case 'report':
                this.contentArea.innerHTML = '<h2>Report</h2><p>Report analytics page</p>';
                break;
            default:
                this.contentArea.innerHTML = '<h2>Orders</h2><p>Order management page</p>';
        }
    }

    /**
     * Get the current active tab
     * @returns {string} - The current tab name
     */
    getCurrentTab() {
        return this.currentTab;
    }
}

// Export router for use in app.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Router;
}
