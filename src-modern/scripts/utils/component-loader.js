// ==========================================================================
// Component Loader - Lazy load components for better performance
// ==========================================================================

class ComponentLoader {
  constructor() {
    this.loadedComponents = new Set();
    this.loadingPromises = new Map();
  }

  // Lazy load a component
  async loadComponent(componentName) {
    if (this.loadedComponents.has(componentName)) {
      return; // Already loaded
    }

    if (this.loadingPromises.has(componentName)) {
      return this.loadingPromises.get(componentName); // Already loading
    }

    const loadPromise = this.doLoadComponent(componentName);
    this.loadingPromises.set(componentName, loadPromise);

    try {
      await loadPromise;
      this.loadedComponents.add(componentName);
      console.log(`📦 Component loaded: ${componentName}`);
    } catch (error) {
      console.error(`Failed to load component ${componentName}:`, error);
    } finally {
      this.loadingPromises.delete(componentName);
    }
  }

  // Actually load the component
  async doLoadComponent(componentName) {
    const componentMap = {
      'users': () => import('../components/users.js'),
      'analytics': () => import('../components/analytics.js'),
      'products': () => import('../components/products.js'),
      'orders': () => import('../components/orders.js'),
      'reports': () => import('../components/reports.js'),
      'settings': () => import('../components/settings.js'),
      'security': () => import('../components/security.js'),
      'help': () => import('../components/help.js')
    };

    const loader = componentMap[componentName];
    if (!loader) {
      throw new Error(`Unknown component: ${componentName}`);
    }

    return loader();
  }

  // Preload components based on current page
  preloadRelatedComponents(currentPage) {
    const relatedComponents = {
      'dashboard': ['users', 'analytics'],
      'users': ['analytics', 'settings'],
      'analytics': ['reports', 'users'],
      'products': ['orders', 'analytics'],
      'orders': ['products', 'users'],
      'reports': ['analytics', 'users'],
      'settings': ['security', 'users'],
      'security': ['settings', 'users'],
      'help': ['settings']
    };

    const related = relatedComponents[currentPage] || [];
    
    // Preload after a delay to not interfere with current page
    setTimeout(() => {
      related.forEach(component => {
        this.loadComponent(component);
      });
    }, 1000);
  }

  // Setup intersection observer for lazy loading
  setupLazyLoading() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const component = entry.target.dataset.component;
          if (component) {
            this.loadComponent(component);
            observer.unobserve(entry.target);
          }
        }
      });
    }, {
      rootMargin: '50px'
    });

    // Observe elements with data-component attribute
    document.querySelectorAll('[data-component]').forEach(el => {
      observer.observe(el);
    });
  }

  // Initialize
  init() {
    const currentPage = document.body.dataset.page;
    
    // Load current page component immediately
    if (currentPage && currentPage !== 'dashboard') {
      this.loadComponent(currentPage);
    }

    // Preload related components
    this.preloadRelatedComponents(currentPage);

    // Setup lazy loading
    this.setupLazyLoading();

    console.log('📦 Component loader initialized');
  }
}

export default new ComponentLoader();