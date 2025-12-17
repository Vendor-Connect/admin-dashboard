// ==========================================================================
// Turbo Navigation - Ultra-fast SPA-like navigation
// ==========================================================================

class TurboNavigation {
  constructor() {
    this.cache = new Map();
    this.preloadedContent = new Map();
    this.currentPage = null;
    this.isNavigating = false;
  }

  // Initialize turbo navigation
  init() {
    this.setupInterceptors();
    this.preloadAllPages();
    this.setupInstantPreview();
    console.log('🚀 Turbo Navigation initialized - Ultra-fast mode enabled!');
  }

  // Intercept all sidebar navigation clicks
  setupInterceptors() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('.sidebar-nav a[href$=".html"]');
      if (link && !this.isNavigating) {
        e.preventDefault();
        this.navigateInstantly(link.href, link);
      }
    });
  }

  // Navigate instantly without page reload
  async navigateInstantly(url, linkElement) {
    if (this.isNavigating) return;
    
    this.isNavigating = true;
    const startTime = performance.now();

    try {
      // Immediate visual feedback
      this.updateActiveState(linkElement);
      this.showNavigationIndicator();

      // Get cached content or fetch
      const content = await this.getPageContent(url);
      
      if (content) {
        // Replace main content instantly
        this.replaceMainContent(content);
        
        // Update URL without reload
        history.pushState({ url }, '', url);
        
        // Update page title
        this.updatePageTitle(content);
        
        // Initialize page-specific components
        await this.initializePageComponents(url);
        
        const endTime = performance.now();
        console.log(`⚡ Instant navigation: ${(endTime - startTime).toFixed(2)}ms`);
      } else {
        // Fallback to normal navigation
        window.location.href = url;
      }
    } catch (error) {
      console.error('Turbo navigation failed:', error);
      window.location.href = url;
    } finally {
      this.isNavigating = false;
      this.hideNavigationIndicator();
    }
  }

  // Get page content (cached or fetch)
  async getPageContent(url) {
    if (this.preloadedContent.has(url)) {
      return this.preloadedContent.get(url);
    }

    try {
      const response = await fetch(url);
      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const content = {
        main: doc.querySelector('.admin-main')?.innerHTML || '',
        title: doc.querySelector('title')?.textContent || '',
        bodyClass: doc.body.className,
        dataPage: doc.body.dataset.page
      };
      
      this.preloadedContent.set(url, content);
      return content;
    } catch (error) {
      console.error(`Failed to fetch ${url}:`, error);
      return null;
    }
  }

  // Replace main content area
  replaceMainContent(content) {
    const mainElement = document.querySelector('.admin-main');
    if (mainElement && content.main) {
      // Fade out
      mainElement.style.opacity = '0.3';
      
      setTimeout(() => {
        mainElement.innerHTML = content.main;
        
        // Update body attributes
        document.body.className = content.bodyClass;
        document.body.dataset.page = content.dataPage;
        
        // Clear any existing chart initialization flags
        document.querySelectorAll('[data-chart-initialized]').forEach(el => {
          el.removeAttribute('data-chart-initialized');
        });
        
        // Fade in
        mainElement.style.opacity = '1';
        
        // Scroll to top
        mainElement.scrollTop = 0;
        
        // Re-initialize Bootstrap components
        this.reinitializeBootstrap();
      }, 50);
    }
  }

  // Update page title
  updatePageTitle(content) {
    if (content.title) {
      document.title = content.title;
    }
  }

  // Update active navigation state
  updateActiveState(activeLink) {
    // Remove active from all links
    document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
      link.classList.remove('active');
    });
    
    // Add active to clicked link
    activeLink.classList.add('active');
  }

  // Show navigation indicator
  showNavigationIndicator() {
    let indicator = document.getElementById('turbo-indicator');
    if (!indicator) {
      indicator = document.createElement('div');
      indicator.id = 'turbo-indicator';
      indicator.innerHTML = '<div class="spinner"></div>';
      indicator.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #007bff;
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 12px;
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 12px rgba(0,123,255,0.3);
        transform: translateY(-100px);
        transition: transform 0.3s ease;
      `;
      
      const style = document.createElement('style');
      style.textContent = `
        #turbo-indicator .spinner {
          width: 12px;
          height: 12px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
      document.body.appendChild(indicator);
    }
    
    indicator.style.transform = 'translateY(0)';
  }

  // Hide navigation indicator
  hideNavigationIndicator() {
    const indicator = document.getElementById('turbo-indicator');
    if (indicator) {
      indicator.style.transform = 'translateY(-100px)';
    }
  }

  // Preload all pages aggressively
  async preloadAllPages() {
    const pages = [
      './users.html',
      './analytics.html', 
      './products.html',
      './orders.html',
      './reports.html',
      './settings.html',
      './security.html',
      './help.html'
    ];

    // Preload 2 pages immediately, then others with delay
    const immediate = pages.slice(0, 2);
    const delayed = pages.slice(2);

    // Immediate preload
    immediate.forEach(url => {
      setTimeout(() => this.getPageContent(url), 500);
    });

    // Delayed preload
    delayed.forEach((url, index) => {
      setTimeout(() => this.getPageContent(url), 1000 + (index * 300));
    });
  }

  // Setup instant preview on hover
  setupInstantPreview() {
    let previewTimeout;
    
    document.querySelectorAll('.sidebar-nav a[href$=".html"]').forEach(link => {
      link.addEventListener('mouseenter', () => {
        previewTimeout = setTimeout(async () => {
          await this.getPageContent(link.href);
          console.log(`📄 Preloaded: ${link.href}`);
        }, 100); // Even faster - 100ms
      });
      
      link.addEventListener('mouseleave', () => {
        clearTimeout(previewTimeout);
      });
    });
  }

  // Initialize page-specific components
  async initializePageComponents(url) {
    const pageName = url.split('/').pop().replace('.html', '');
    
    // Dynamically import and initialize page component
    try {
      switch (pageName) {
        case 'users':
          await import('../components/users.js');
          // Force chart reinitialization for users page
          setTimeout(() => {
            this.reinitializeCharts();
            if (window.chartManager) {
              window.chartManager.reinitializeAllCharts();
            }
          }, 150);
          break;
        case 'analytics':
          await import('../components/analytics.js');
          setTimeout(() => {
            this.reinitializeCharts();
            if (window.chartManager) {
              window.chartManager.reinitializeAllCharts();
            }
          }, 150);
          break;
        case 'products':
          await import('../components/products.js');
          setTimeout(() => {
            this.reinitializeCharts();
            if (window.chartManager) {
              window.chartManager.reinitializeAllCharts();
            }
          }, 150);
          break;
        case 'orders':
          await import('../components/orders.js');
          break;
        case 'reports':
          await import('../components/reports.js');
          setTimeout(() => this.reinitializeCharts(), 100);
          break;
        case 'settings':
          await import('../components/settings.js');
          break;
        case 'security':
          await import('../components/security.js');
          break;
        case 'help':
          await import('../components/help.js');
          break;
      }
      
      // Re-initialize Alpine.js for new content
      if (window.Alpine) {
        window.Alpine.initTree(document.querySelector('.admin-main'));
      }
    } catch (error) {
      console.warn(`Component initialization failed for ${pageName}:`, error);
    }
  }

  // Re-initialize Bootstrap components
  reinitializeBootstrap() {
    // Re-initialize tooltips
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(element => {
      new bootstrap.Tooltip(element);
    });

    // Re-initialize dropdowns
    document.querySelectorAll('[data-bs-toggle="dropdown"]').forEach(element => {
      new bootstrap.Dropdown(element);
    });

    // Re-initialize modals
    document.querySelectorAll('.modal').forEach(element => {
      new bootstrap.Modal(element);
    });
  }

  // Re-initialize charts for pages that have them
  reinitializeCharts() {
    try {
      // Check if ApexCharts is available
      if (typeof ApexCharts === 'undefined') {
        console.warn('ApexCharts not loaded, skipping chart initialization');
        return;
      }

      // Users page charts
      const activeUserChart = document.querySelector('#activeUserChart');
      const userGrowthChart = document.querySelector('#userGrowthChart');

      if (activeUserChart && !activeUserChart.hasAttribute('data-chart-initialized')) {
        activeUserChart.setAttribute('data-chart-initialized', 'true');
        const activeUserOptions = {
          series: [{
            name: 'Active Users',
            data: [65, 70, 80, 85, 90, 95, 88]
          }],
          chart: {
            type: 'line',
            height: 50,
            sparkline: { enabled: true }
          },
          stroke: { curve: 'smooth', width: 2 },
          colors: ['#10b981']
        };
        new ApexCharts(activeUserChart, activeUserOptions).render();
        console.log('📊 Active User Chart initialized');
      }

      if (userGrowthChart && !userGrowthChart.hasAttribute('data-chart-initialized')) {
        userGrowthChart.setAttribute('data-chart-initialized', 'true');
        const userGrowthOptions = {
          series: [{
            name: 'New Users',
            data: [5, 8, 12, 15, 10, 18, 22]
          }],
          chart: {
            type: 'bar',
            height: 250,
            width: '100%',
            toolbar: { show: false },
            parentHeightOffset: 0,
            offsetX: 0,
            offsetY: 0,
            zoom: { enabled: false },
            selection: { enabled: false }
          },
          responsive: [{
            breakpoint: 768,
            options: {
              chart: { height: 200 }
            }
          }],
          colors: ['#6366f1'],
          plotOptions: {
            bar: {
              borderRadius: 4,
              columnWidth: '50%',
              barHeight: '70%',
              distributed: false
            }
          },
          xaxis: {
            categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: {
              style: {
                fontSize: '12px',
                colors: '#64748b'
              }
            }
          },
          yaxis: { show: false },
          grid: { show: false },
          dataLabels: { enabled: false },
          tooltip: { theme: 'light' }
        };
        new ApexCharts(userGrowthChart, userGrowthOptions).render();
        console.log('📊 User Growth Chart initialized');
      }

      // Analytics page charts
      const salesChart = document.querySelector('#salesChart');
      if (salesChart && !salesChart.hasAttribute('data-chart-initialized')) {
        salesChart.setAttribute('data-chart-initialized', 'true');
        const salesData = {
          series: [{
            name: 'Sales',
            data: [65, 78, 85, 92, 88, 95, 102]
          }],
          chart: {
            type: 'area',
            height: 300,
            toolbar: { show: false }
          },
          colors: ['#6366f1'],
          fill: {
            type: 'gradient',
            gradient: {
              shadeIntensity: 1,
              opacityFrom: 0.7,
              opacityTo: 0.3,
            }
          },
          stroke: {
            curve: 'smooth',
            width: 2
          },
          xaxis: {
            categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          },
          yaxis: {
            title: {
              text: 'Sales (₹1000s)'
            }
          },
          tooltip: {
            y: {
              formatter: function (val) {
                return "₹" + val + "k"
              }
            }
          }
        };
        new ApexCharts(salesChart, salesData).render();
        console.log('📊 Sales Chart initialized');
      }

      // Products page charts
      const categoryChart = document.querySelector('#categoryChart');
      if (categoryChart && !categoryChart.hasAttribute('data-chart-initialized')) {
        categoryChart.setAttribute('data-chart-initialized', 'true');
        const chartData = {
          series: [25, 15, 10, 8],
          chart: {
            type: 'donut',
            height: 200
          },
          labels: ['Vegetables', 'Clothing', 'Books', 'Home'],
          colors: ['#10b981', '#8b5cf6', '#06b6d4', '#10b981'],
          plotOptions: {
            pie: {
              donut: {
                size: '70%'
              }
            }
          },
          legend: {
            show: false
          },
          tooltip: {
            y: {
              formatter: function (val) {
                return val + " products"
              }
            }
          }
        };
        new ApexCharts(categoryChart, chartData).render();
        console.log('📊 Category Chart initialized');
      }

    } catch (error) {
      console.error('Chart initialization failed:', error);
    }
  }

  // Handle browser back/forward
  setupHistoryHandling() {
    window.addEventListener('popstate', (event) => {
      if (event.state && event.state.url) {
        const link = document.querySelector(`a[href="${event.state.url}"]`);
        if (link) {
          this.navigateInstantly(event.state.url, link);
        }
      }
    });
  }
}

export default new TurboNavigation();