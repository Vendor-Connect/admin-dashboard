// ==========================================================================
// Authentication Manager - Handles login state and session management
// ==========================================================================

class AuthManager {
  constructor() {
    this.currentUser = null;
    this.isAuthenticated = false;
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes in milliseconds
    this.checkInterval = null;
    this.init();
  }

  // Initialize authentication state
  init() {
    this.loadAuthState();
    this.startSessionCheck();
  }

  // Load authentication state from localStorage
  loadAuthState() {
    try {
      const authData = localStorage.getItem('authData');
      if (authData) {
        const parsed = JSON.parse(authData);
        const now = Date.now();

        // Check if session is still valid
        if (parsed.expiresAt && parsed.expiresAt > now) {
          this.currentUser = parsed.user;
          this.isAuthenticated = true;
          this.extendSession();
        } else {
          // Session expired, clear it
          this.logout();
        }
      }
    } catch (error) {
      console.error('Error loading auth state:', error);
      this.logout();
    }
  }

  // Save authentication state to localStorage
  saveAuthState() {
    if (this.isAuthenticated && this.currentUser) {
      const authData = {
        user: this.currentUser,
        expiresAt: Date.now() + this.sessionTimeout,
        loginTime: Date.now()
      };
      localStorage.setItem('authData', JSON.stringify(authData));
    }
  }

  // Extend session timeout
  extendSession() {
    if (this.isAuthenticated) {
      this.saveAuthState();
    }
  }

  // Start periodic session check
  startSessionCheck() {
    this.checkInterval = setInterval(() => {
      if (this.isAuthenticated) {
        const authData = JSON.parse(localStorage.getItem('authData') || '{}');
        if (authData.expiresAt && authData.expiresAt <= Date.now()) {
          this.logout();
          this.redirectToLogin('Session expired. Please log in again.');
        }
      }
    }, 60000); // Check every minute
  }

  // Stop session check
  stopSessionCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  // Login method
  async login(credentials) {
    try {
      // Simulate API call - replace with real authentication
      const response = await this.mockAuthenticate(credentials);

      if (response.success) {
        this.currentUser = response.user;
        this.isAuthenticated = true;
        this.saveAuthState();

        // Remember email if requested
        if (credentials.rememberMe) {
          localStorage.setItem('rememberedEmail', credentials.email);
        }

        return { success: true, user: this.currentUser };
      } else {
        return { success: false, error: response.error };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed. Please try again.' };
    }
  }

  // Mock authentication - replace with real API call
  async mockAuthenticate(credentials) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simple mock validation - accept any email/password combination for demo
        if (credentials.email && credentials.password) {
          resolve({
            success: true,
            user: {
              id: 1,
              name: 'Akshay',
              email: credentials.email,
              role: 'admin',
              avatar: '/assets/images/avatar-placeholder.svg',
              lastLogin: new Date().toISOString()
            }
          });
        } else {
          resolve({
            success: false,
            error: 'Invalid credentials'
          });
        }
      }, 1000); // Simulate network delay
    });
  }

  // Logout method
  logout() {
    this.currentUser = null;
    this.isAuthenticated = false;
    localStorage.removeItem('authData');
    this.stopSessionCheck();
  }

  // Check if user is authenticated
  checkAuth() {
    return this.isAuthenticated;
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Redirect to login page
  redirectToLogin(message = null) {
    const currentPath = window.location.pathname;
    const loginUrl = './login.html';

    // Don't redirect if already on login page
    if (currentPath.includes('login.html')) {
      return;
    }

    if (message) {
      // Store message to show after redirect
      sessionStorage.setItem('loginMessage', message);
    }

    window.location.href = loginUrl;
  }

  // Check if current page requires authentication
  requiresAuth() {
    const protectedPages = [
      '/index.html',
      '/dashboard',
      '/analytics.html',
      '/users.html',
      '/products.html',
      '/orders.html',
      '/reports.html',
      '/messages.html',
      '/calendar.html',
      '/settings.html',
      '/security.html',
      '/help.html',
      '/forms.html',
      '/elements.html',
      '/elements-buttons.html',
      '/elements-alerts.html',
      '/elements-badges.html',
      '/elements-cards.html',
      '/elements-modals.html',
      '/elements-forms.html',
      '/elements-tables.html'
    ];

    const currentPath = window.location.pathname;
    return protectedPages.some(page => currentPath.includes(page));
  }

  // Initialize page authentication check
  initPageAuth() {
    if (this.requiresAuth() && !this.checkAuth()) {
      this.redirectToLogin('Please log in to access this page.');
      return false;
    }

    // Extend session on page activity
    const extendOnActivity = () => this.extendSession();
    document.addEventListener('click', extendOnActivity);
    document.addEventListener('keypress', extendOnActivity);

    return true;
  }

  // Update user profile
  updateUser(updates) {
    if (this.currentUser) {
      this.currentUser = { ...this.currentUser, ...updates };
      this.saveAuthState();
    }
  }

  // Destroy auth manager
  destroy() {
    this.stopSessionCheck();
    this.logout();
  }
}

// Create global instance
const authManager = new AuthManager();

export default authManager;
