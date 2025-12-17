// ==========================================================================
// Chart Manager - Ensure charts are always initialized properly
// ==========================================================================

class ChartManager {
  constructor() {
    this.initializedCharts = new Set();
    this.chartConfigs = new Map();
    this.observer = null;
  }

  // Initialize chart manager
  init() {
    this.setupChartConfigs();
    this.setupMutationObserver();
    this.initializeVisibleCharts();
    console.log('📊 Chart Manager initialized');
  }

  // Setup chart configurations
  setupChartConfigs() {
    // Users page charts
    this.chartConfigs.set('activeUserChart', {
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
    });

    this.chartConfigs.set('userGrowthChart', {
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
    });

    // Analytics page charts
    this.chartConfigs.set('salesChart', {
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
    });

    // Products page charts
    this.chartConfigs.set('categoryChart', {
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
    });
  }

  // Setup mutation observer to watch for new chart elements
  setupMutationObserver() {
    this.observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              this.initializeChartsInElement(node);
            }
          });
        }
      });
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Initialize charts in a specific element
  initializeChartsInElement(element) {
    const chartElements = element.querySelectorAll ? 
      element.querySelectorAll('[id$="Chart"]') : 
      (element.id && element.id.endsWith('Chart') ? [element] : []);

    chartElements.forEach(chartEl => {
      this.initializeChart(chartEl);
    });
  }

  // Initialize all visible charts
  initializeVisibleCharts() {
    // Wait for ApexCharts to be available
    const checkApexCharts = () => {
      if (typeof ApexCharts !== 'undefined') {
        document.querySelectorAll('[id$="Chart"]').forEach(chartEl => {
          this.initializeChart(chartEl);
        });
      } else {
        setTimeout(checkApexCharts, 100);
      }
    };
    
    checkApexCharts();
  }

  // Initialize a single chart
  initializeChart(chartElement) {
    if (!chartElement || this.initializedCharts.has(chartElement.id)) {
      return;
    }

    if (typeof ApexCharts === 'undefined') {
      console.warn('ApexCharts not available, retrying...');
      setTimeout(() => this.initializeChart(chartElement), 200);
      return;
    }

    const config = this.chartConfigs.get(chartElement.id);
    if (!config) {
      console.warn(`No configuration found for chart: ${chartElement.id}`);
      return;
    }

    try {
      // Clear any existing content
      chartElement.innerHTML = '';
      
      // Create and render chart
      const chart = new ApexCharts(chartElement, config);
      chart.render();
      
      this.initializedCharts.add(chartElement.id);
      console.log(`📊 Chart initialized: ${chartElement.id}`);
      
      // Store chart instance for potential cleanup
      chartElement._chartInstance = chart;
      
    } catch (error) {
      console.error(`Failed to initialize chart ${chartElement.id}:`, error);
    }
  }

  // Force reinitialize all charts
  reinitializeAllCharts() {
    this.initializedCharts.clear();
    
    // Destroy existing chart instances
    document.querySelectorAll('[id$="Chart"]').forEach(chartEl => {
      if (chartEl._chartInstance) {
        try {
          chartEl._chartInstance.destroy();
        } catch (e) {
          console.warn('Failed to destroy chart instance:', e);
        }
        delete chartEl._chartInstance;
      }
    });
    
    // Reinitialize
    setTimeout(() => {
      this.initializeVisibleCharts();
    }, 100);
  }

  // Cleanup
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    this.initializedCharts.clear();
  }
}

export default new ChartManager();