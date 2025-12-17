// ==========================================================================
// Ultra Preloader - Aggressive resource preloading for maximum speed
// ==========================================================================

class UltraPreloader {
  constructor() {
    this.preloadedResources = new Set();
    this.criticalResources = [
      // CSS
      'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css',
      
      // JavaScript modules
      './scripts/components/users.js',
      './scripts/components/analytics.js',
      './scripts/components/products.js',
      './scripts/components/orders.js',
      './scripts/components/reports.js',
      './scripts/components/settings.js',
      './scripts/components/security.js',
      
      // Images
      '/assets/images/avatar-placeholder.svg',
      '/assets/images/carrot-logo.svg'
    ];
  }

  // Initialize ultra preloader
  init() {
    this.preloadCriticalResources();
    this.setupDNSPrefetch();
    this.optimizeImages();
    this.preloadFonts();
    console.log('⚡ Ultra Preloader initialized - Maximum speed mode!');
  }

  // Preload critical resources immediately
  preloadCriticalResources() {
    this.criticalResources.forEach((resource, index) => {
      setTimeout(() => {
        this.preloadResource(resource);
      }, index * 50); // Stagger by 50ms
    });
  }

  // Preload a single resource
  preloadResource(href) {
    if (this.preloadedResources.has(href)) return;

    const link = document.createElement('link');
    
    if (href.endsWith('.js')) {
      link.rel = 'modulepreload';
    } else if (href.endsWith('.css')) {
      link.rel = 'preload';
      link.as = 'style';
    } else if (href.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
      link.rel = 'preload';
      link.as = 'image';
    } else {
      link.rel = 'prefetch';
    }
    
    link.href = href;
    link.crossOrigin = 'anonymous';
    
    document.head.appendChild(link);
    this.preloadedResources.add(href);
    
    console.log(`📦 Preloaded: ${href}`);
  }

  // Setup DNS prefetch for external resources
  setupDNSPrefetch() {
    const domains = [
      'fonts.googleapis.com',
      'fonts.gstatic.com',
      'cdn.jsdelivr.net',
      'cdnjs.cloudflare.com'
    ];

    domains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = `//${domain}`;
      document.head.appendChild(link);
    });
  }

  // Optimize images with lazy loading and preloading
  optimizeImages() {
    // Preload critical images
    const criticalImages = [
      '/assets/images/carrot-logo.svg',
      '/assets/images/avatar-placeholder.svg'
    ];

    criticalImages.forEach(src => {
      const img = new Image();
      img.src = src;
    });

    // Setup lazy loading for other images
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach(img => imageObserver.observe(img));
  }

  // Preload fonts for faster text rendering
  preloadFonts() {
    const fonts = [
      'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2'
    ];

    fonts.forEach(font => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      link.href = font;
      document.head.appendChild(link);
    });
  }

  // Preload next likely pages based on current page
  preloadLikelyPages(currentPage) {
    const pageRelations = {
      'index': ['users', 'analytics'],
      'users': ['analytics', 'settings'],
      'analytics': ['reports', 'users'],
      'products': ['orders', 'analytics'],
      'orders': ['products', 'users'],
      'reports': ['analytics', 'users'],
      'settings': ['security', 'users'],
      'security': ['settings'],
      'help': ['settings']
    };

    const likelyPages = pageRelations[currentPage] || [];
    likelyPages.forEach((page, index) => {
      setTimeout(() => {
        this.preloadResource(`./${page}.html`);
      }, 200 + (index * 100));
    });
  }

  // Aggressive caching strategy
  setupAggressiveCaching() {
    // Cache all navigation links
    document.querySelectorAll('.sidebar-nav a[href$=".html"]').forEach(link => {
      link.addEventListener('mouseenter', () => {
        // Immediate preload on hover
        this.preloadResource(link.href);
      });
    });
  }
}

export default new UltraPreloader();