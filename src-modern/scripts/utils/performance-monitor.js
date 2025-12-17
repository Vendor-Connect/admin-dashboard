// ==========================================================================
// Performance Monitor - Track and display navigation performance
// ==========================================================================

class PerformanceMonitor {
  constructor() {
    this.metrics = {
      navigationTimes: [],
      loadTimes: [],
      interactionTimes: []
    };
    this.isEnabled = true;
  }

  // Initialize performance monitoring
  init() {
    if (!this.isEnabled) return;
    
    this.setupNavigationTracking();
    this.setupInteractionTracking();
    this.createPerformanceDisplay();
    console.log('📊 Performance Monitor initialized');
  }

  // Track navigation performance
  setupNavigationTracking() {
    let navigationStart = 0;
    
    document.addEventListener('click', (e) => {
      const link = e.target.closest('.sidebar-nav a[href$=".html"]');
      if (link) {
        navigationStart = performance.now();
      }
    });

    // Track when navigation completes
    const observer = new MutationObserver(() => {
      if (navigationStart > 0) {
        const navigationTime = performance.now() - navigationStart;
        this.recordNavigation(navigationTime);
        navigationStart = 0;
      }
    });

    observer.observe(document.querySelector('.admin-main') || document.body, {
      childList: true,
      subtree: true
    });
  }

  // Track interaction performance
  setupInteractionTracking() {
    let interactionStart = 0;
    
    document.addEventListener('mousedown', () => {
      interactionStart = performance.now();
    });
    
    document.addEventListener('mouseup', () => {
      if (interactionStart > 0) {
        const interactionTime = performance.now() - interactionStart;
        this.recordInteraction(interactionTime);
        interactionStart = 0;
      }
    });
  }

  // Record navigation time
  recordNavigation(time) {
    this.metrics.navigationTimes.push(time);
    
    // Keep only last 10 measurements
    if (this.metrics.navigationTimes.length > 10) {
      this.metrics.navigationTimes.shift();
    }
    
    this.updateDisplay();
    
    // Log performance
    const status = time < 100 ? '🚀 ULTRA FAST' : 
                  time < 300 ? '⚡ FAST' : 
                  time < 500 ? '✅ GOOD' : '⚠️ SLOW';
    
    console.log(`${status} Navigation: ${time.toFixed(2)}ms`);
  }

  // Record interaction time
  recordInteraction(time) {
    this.metrics.interactionTimes.push(time);
    
    if (this.metrics.interactionTimes.length > 20) {
      this.metrics.interactionTimes.shift();
    }
  }

  // Create performance display
  createPerformanceDisplay() {
    const display = document.createElement('div');
    display.id = 'perf-monitor';
    display.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 11px;
      z-index: 9998;
      min-width: 120px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
      pointer-events: none;
    `;
    
    display.innerHTML = `
      <div style="margin-bottom: 4px; font-weight: bold; color: #00ff88;">⚡ TURBO MODE</div>
      <div id="nav-time">Nav: --ms</div>
      <div id="avg-time">Avg: --ms</div>
      <div id="status">Status: Ready</div>
    `;
    
    document.body.appendChild(display);
    
    // Show after delay
    setTimeout(() => {
      display.style.opacity = '0.9';
      display.style.transform = 'translateY(0)';
    }, 1000);
    
    // Hide after 10 seconds
    setTimeout(() => {
      display.style.opacity = '0';
      display.style.transform = 'translateY(20px)';
    }, 10000);
  }

  // Update performance display
  updateDisplay() {
    const display = document.getElementById('perf-monitor');
    if (!display) return;
    
    const navTimes = this.metrics.navigationTimes;
    if (navTimes.length === 0) return;
    
    const lastTime = navTimes[navTimes.length - 1];
    const avgTime = navTimes.reduce((a, b) => a + b, 0) / navTimes.length;
    
    const navTimeEl = display.querySelector('#nav-time');
    const avgTimeEl = display.querySelector('#avg-time');
    const statusEl = display.querySelector('#status');
    
    if (navTimeEl) navTimeEl.textContent = `Nav: ${lastTime.toFixed(0)}ms`;
    if (avgTimeEl) avgTimeEl.textContent = `Avg: ${avgTime.toFixed(0)}ms`;
    
    if (statusEl) {
      const status = avgTime < 100 ? 'ULTRA FAST 🚀' : 
                    avgTime < 300 ? 'FAST ⚡' : 
                    avgTime < 500 ? 'GOOD ✅' : 'SLOW ⚠️';
      statusEl.textContent = `Status: ${status}`;
    }
    
    // Show display temporarily
    display.style.opacity = '0.9';
    display.style.transform = 'translateY(0)';
    
    setTimeout(() => {
      display.style.opacity = '0.3';
    }, 2000);
  }

  // Get performance summary
  getSummary() {
    const navTimes = this.metrics.navigationTimes;
    if (navTimes.length === 0) return null;
    
    const avg = navTimes.reduce((a, b) => a + b, 0) / navTimes.length;
    const min = Math.min(...navTimes);
    const max = Math.max(...navTimes);
    
    return {
      average: avg.toFixed(2),
      minimum: min.toFixed(2),
      maximum: max.toFixed(2),
      samples: navTimes.length
    };
  }
}

export default new PerformanceMonitor();