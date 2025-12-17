// ==========================================================================
// Service Worker Registration
// ==========================================================================

class ServiceWorkerManager {
  constructor() {
    this.swRegistration = null;
  }

  // Register service worker
  async register() {
    if ('serviceWorker' in navigator) {
      try {
        this.swRegistration = await navigator.serviceWorker.register('/sw.js');
        console.log('🔧 Service Worker registered successfully');
        
        // Cache pages after registration
        this.cachePages();
        
        // Listen for updates
        this.swRegistration.addEventListener('updatefound', () => {
          console.log('🔄 Service Worker update found');
        });
        
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  // Cache pages for offline access
  async cachePages() {
    if (this.swRegistration && this.swRegistration.active) {
      try {
        const messageChannel = new MessageChannel();
        
        const response = await new Promise((resolve) => {
          messageChannel.port1.onmessage = (event) => {
            resolve(event.data);
          };
          
          this.swRegistration.active.postMessage(
            { type: 'CACHE_PAGES' },
            [messageChannel.port2]
          );
        });
        
        if (response.success) {
          console.log('📄 Pages cached for offline access');
        }
      } catch (error) {
        console.error('Failed to cache pages:', error);
      }
    }
  }

  // Initialize
  init() {
    // Register service worker after page load
    if (document.readyState === 'complete') {
      this.register();
    } else {
      window.addEventListener('load', () => this.register());
    }
  }
}

export default new ServiceWorkerManager();