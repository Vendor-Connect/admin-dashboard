// ==========================================================================
// Fast Navigation System - Optimize sidebar navigation performance
// ==========================================================================

class FastNavigation {
  constructor() {
    this.cache = new Map();
    this.prefetchedResources = new Set();
    this.navigationStartTime = 0;
  }

  // Prefetch critical resources
  prefetchResources() {
    const resources = [
      './scripts/components/users.js',
      './scripts/components/analytics.js',
      './scripts/components/products.js',
      './scripts/components/settings.js',
      './scripts/components/security.js'
    ];

    resources.forEach(resource => {
      if (!this.prefetchedResources.has(resource)) {
        const link = document.createElement('link');
        link.rel = 'modulepreload';
        link.href = resource;
        document.head.appendChild(link);
        this.prefetchedResources.add(resource);
      }
    });
  }

  // Add instant feedback for navigation
  addInstantFeedback() {
    const sidebarLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    
    sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        // Immediate visual feedback
        this.showNavigationFeedback(link);
        this.navigationStartTime = performance.now();
        
        // Track navigation performance
        this.trackNavigation(link.href);
      });
    });
  }

  // Show immediate visual feedback
  showNavigationFeedback(link) {
    // Remove active class from all links
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(l => {
      l.classList.remove('active');
    });
    
    // Add active class to clicked link immediately
    link.classList.add('active');
    
    // Add loading animation
    const icon = link.querySelector('i');
    if (icon) {
      icon.style.animation = 'pulse 0.6s ease-in-out infinite';
      
      // Remove animation after navigation
      setTimeout(() => {
        icon.style.animation = '';
      }, 1000);
    }
  }

  // Track navigation performance
  trackNavigation(url) {
    const pageName = url.split('/').pop().replace('.html', '');
    
    window.addEventListener('load', () => {
      const navigationTime = performance.now() - this.navigationStartTime;
      console.log(`📊 Navigation to ${pageName}: ${navigationTime.toFixed(2)}ms`);
      
      // Store performance data
      if (!this.cache.has('performance')) {
        this.cache.set('performance', {});
      }
      
      const perfData = this.cache.get('performance');
      perfData[pageName] = navigationTime;
    }, { once: true });
  }

  // Optimize CSS loading
  optimizeCSS() {
    // Add critical CSS inline for faster rendering
    const criticalCSS = `
      .nav-link {
        transition: all 0.15s ease-in-out !important;
      }
      
      .nav-link:hover {
        background-color: rgba(0, 123, 255, 0.1) !important;
        transform: translateX(2px);
      }
      
      .nav-link.active {
        background-color: #007bff !important;
        color: white !important;
        box-shadow: 0 2px 4px rgba(0, 123, 255, 0.3);
      }
      
      .sidebar-nav {
        will-change: transform;
      }
      
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
    `;
    
    const style = document.createElement('style');
    style.textContent = criticalCSS;
    document.head.appendChild(style);
  }

  // Add keyboard navigation
  addKeyboardNavigation() {
    const sidebarLinks = Array.from(document.querySelectorAll('.sidebar-nav .nav-link'));
    let currentIndex = sidebarLinks.findIndex(link => link.classList.contains('active'));
    
    document.addEventListener('keydown', (e) => {
      // Only handle if sidebar is focused or no input is focused
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }
      
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          currentIndex = Math.max(0, currentIndex - 1);
          this.focusLink(sidebarLinks[currentIndex]);
          break;
          
        case 'ArrowDown':
          e.preventDefault();
          currentIndex = Math.min(sidebarLinks.length - 1, currentIndex + 1);
          this.focusLink(sidebarLinks[currentIndex]);
          break;
          
        case 'Enter':
          if (sidebarLinks[currentIndex]) {
            e.preventDefault();
            sidebarLinks[currentIndex].click();
          }
          break;
      }
    });
  }

  // Focus a sidebar link
  focusLink(link) {
    // Remove focus from all links
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(l => {
      l.classList.remove('keyboard-focus');
    });
    
    // Add focus to current link
    link.classList.add('keyboard-focus');
    link.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Add keyboard focus styles
    if (!document.querySelector('#keyboard-focus-styles')) {
      const style = document.createElement('style');
      style.id = 'keyboard-focus-styles';
      style.textContent = `
        .nav-link.keyboard-focus {
          outline: 2px solid #007bff;
          outline-offset: 2px;
        }
      `;
      document.head.appendChild(style);
    }
  }

  // Add progress indicator
  addProgressIndicator() {
    const progressBar = document.createElement('div');
    progressBar.id = 'navigation-progress';
    progressBar.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 0%;
      height: 3px;
      background: linear-gradient(90deg, #007bff, #0056b3);
      z-index: 9999;
      transition: width 0.3s ease;
      opacity: 0;
    `;
    document.body.appendChild(progressBar);

    // Show progress on navigation
    document.addEventListener('beforeunload', () => {
      progressBar.style.opacity = '1';
      progressBar.style.width = '30%';
    });

    // Complete progress on load
    window.addEventListener('load', () => {
      progressBar.style.width = '100%';
      setTimeout(() => {
        progressBar.style.opacity = '0';
        progressBar.style.width = '0%';
      }, 200);
    });
  }

  // Initialize all optimizations
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initOptimizations());
    } else {
      this.initOptimizations();
    }
  }

  initOptimizations() {
    this.prefetchResources();
    this.optimizeCSS();
    this.addInstantFeedback();
    this.addKeyboardNavigation();
    this.addProgressIndicator();
    
    console.log('⚡ Fast navigation system initialized');
  }
}

export default new FastNavigation();