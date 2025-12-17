// ==========================================================================
// Page Preloader - Preload pages for faster navigation
// ==========================================================================

class PagePreloader {
  constructor() {
    this.preloadedPages = new Set();
    this.preloadQueue = [];
    this.isPreloading = false;
    this.maxConcurrentPreloads = 2;
    this.currentPreloads = 0;
  }

  // Preload a page by URL
  async preloadPage(url) {
    if (this.preloadedPages.has(url)) {
      return; // Already preloaded
    }

    if (this.currentPreloads >= this.maxConcurrentPreloads) {
      this.preloadQueue.push(url);
      return;
    }

    this.currentPreloads++;
    
    try {
      // Create a hidden iframe to preload the page
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.style.position = 'absolute';
      iframe.style.left = '-9999px';
      iframe.src = url;
      
      document.body.appendChild(iframe);
      
      // Wait for load
      await new Promise((resolve, reject) => {
        iframe.onload = resolve;
        iframe.onerror = reject;
        setTimeout(reject, 5000); // 5 second timeout
      });
      
      // Remove iframe after a short delay
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 100);
      
      this.preloadedPages.add(url);
      console.log(`📄 Preloaded: ${url}`);
      
    } catch (error) {
      console.warn(`Failed to preload ${url}:`, error);
    } finally {
      this.currentPreloads--;
      
      // Process queue
      if (this.preloadQueue.length > 0 && this.currentPreloads < this.maxConcurrentPreloads) {
        const nextUrl = this.preloadQueue.shift();
        this.preloadPage(nextUrl);
      }
    }
  }

  // Preload critical pages
  preloadCriticalPages() {
    const criticalPages = [
      './users.html',
      './analytics.html',
      './products.html',
      './settings.html'
    ];
    
    // Delay preloading to not interfere with current page load
    setTimeout(() => {
      criticalPages.forEach(url => this.preloadPage(url));
    }, 2000);
  }

  // Setup hover preloading for sidebar links
  setupHoverPreloading() {
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a[href$=".html"]');
    
    sidebarLinks.forEach(link => {
      let hoverTimeout;
      
      link.addEventListener('mouseenter', () => {
        // Preload after 200ms hover
        hoverTimeout = setTimeout(() => {
          this.preloadPage(link.href);
        }, 200);
      });
      
      link.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimeout);
      });
    });
  }

  // Add loading indicator for navigation
  addNavigationLoader() {
    const style = document.createElement('style');
    style.textContent = `
      .nav-link.loading {
        position: relative;
        pointer-events: none;
      }
      
      .nav-link.loading::after {
        content: '';
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 12px;
        height: 12px;
        border: 2px solid #ccc;
        border-top: 2px solid #007bff;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      
      @keyframes spin {
        0% { transform: translateY(-50%) rotate(0deg); }
        100% { transform: translateY(-50%) rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  // Optimize navigation clicks
  optimizeNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a[href$=".html"]');
    
    sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        // Add loading state
        link.classList.add('loading');
        
        // If page is preloaded, navigation will be faster
        if (this.preloadedPages.has(link.href)) {
          console.log(`⚡ Fast navigation to preloaded page: ${link.href}`);
        }
        
        // Remove loading state after navigation starts
        setTimeout(() => {
          link.classList.remove('loading');
        }, 100);
      });
    });
  }

  // Initialize all optimizations
  init() {
    this.addNavigationLoader();
    this.setupHoverPreloading();
    this.optimizeNavigation();
    this.preloadCriticalPages();
    
    console.log('🚀 Page preloader initialized');
  }
}

export default new PagePreloader();