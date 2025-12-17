// ==========================================================================
// Instant Feedback System - Zero-delay user interactions
// ==========================================================================

class InstantFeedback {
  constructor() {
    this.feedbackElements = new Map();
  }

  // Initialize instant feedback
  init() {
    this.setupInstantHover();
    this.setupInstantClick();
    this.setupInstantKeyboard();
    this.addCriticalCSS();
    console.log('⚡ Instant Feedback System activated!');
  }

  // Add critical CSS for instant effects
  addCriticalCSS() {
    const css = `
      /* Ultra-fast transitions */
      .nav-link {
        transition: all 0.08s cubic-bezier(0.4, 0, 0.2, 1) !important;
        transform: translateZ(0); /* Hardware acceleration */
        will-change: background-color, transform, color;
      }
      
      .nav-link:hover {
        background-color: rgba(0, 123, 255, 0.08) !important;
        transform: translateX(3px) translateZ(0);
        color: #007bff !important;
      }
      
      .nav-link.active {
        background-color: #007bff !important;
        color: white !important;
        transform: translateX(0) translateZ(0);
        box-shadow: 0 2px 8px rgba(0, 123, 255, 0.25);
      }
      
      .nav-link.instant-active {
        background-color: #0056b3 !important;
        transform: scale(0.98) translateZ(0);
      }
      
      /* Instant loading states */
      .nav-link.loading::after {
        content: '';
        position: absolute;
        right: 12px;
        top: 50%;
        transform: translateY(-50%);
        width: 10px;
        height: 10px;
        border: 1.5px solid rgba(255,255,255,0.3);
        border-top: 1.5px solid white;
        border-radius: 50%;
        animation: ultraSpin 0.6s linear infinite;
      }
      
      @keyframes ultraSpin {
        0% { transform: translateY(-50%) rotate(0deg); }
        100% { transform: translateY(-50%) rotate(360deg); }
      }
      
      /* Hardware acceleration for sidebar */
      .admin-sidebar {
        transform: translateZ(0);
        will-change: transform;
      }
      
      /* Instant button feedback */
      .btn {
        transition: all 0.06s ease !important;
        transform: translateZ(0);
      }
      
      .btn:active {
        transform: scale(0.96) translateZ(0);
      }
      
      /* Ultra-smooth scrolling */
      .admin-main {
        scroll-behavior: auto; /* Disable smooth scroll for instant feel */
      }
      
      /* Instant form feedback */
      .form-control:focus {
        transition: border-color 0.05s ease, box-shadow 0.05s ease !important;
      }
    `;
    
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  // Setup instant hover effects
  setupInstantHover() {
    document.addEventListener('mouseover', (e) => {
      const navLink = e.target.closest('.nav-link');
      if (navLink && !navLink.classList.contains('active')) {
        // Instant hover state
        navLink.style.backgroundColor = 'rgba(0, 123, 255, 0.08)';
        navLink.style.transform = 'translateX(3px)';
        navLink.style.color = '#007bff';
      }
    });

    document.addEventListener('mouseout', (e) => {
      const navLink = e.target.closest('.nav-link');
      if (navLink && !navLink.classList.contains('active')) {
        // Reset hover state
        navLink.style.backgroundColor = '';
        navLink.style.transform = '';
        navLink.style.color = '';
      }
    });
  }

  // Setup instant click feedback
  setupInstantClick() {
    document.addEventListener('mousedown', (e) => {
      const navLink = e.target.closest('.nav-link');
      if (navLink) {
        // Instant click feedback
        navLink.classList.add('instant-active');
        navLink.style.transform = 'scale(0.98)';
      }
      
      const btn = e.target.closest('.btn');
      if (btn) {
        btn.style.transform = 'scale(0.96)';
      }
    });

    document.addEventListener('mouseup', (e) => {
      const navLink = e.target.closest('.nav-link');
      if (navLink) {
        navLink.classList.remove('instant-active');
        navLink.style.transform = '';
      }
      
      const btn = e.target.closest('.btn');
      if (btn) {
        btn.style.transform = '';
      }
    });
  }

  // Setup instant keyboard feedback
  setupInstantKeyboard() {
    document.addEventListener('keydown', (e) => {
      // Instant keyboard navigation
      if (e.key === 'Tab') {
        const focusedElement = document.activeElement;
        if (focusedElement.classList.contains('nav-link')) {
          focusedElement.style.outline = '2px solid #007bff';
          focusedElement.style.outlineOffset = '2px';
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      if (e.key === 'Tab') {
        const focusedElement = document.activeElement;
        if (focusedElement.classList.contains('nav-link')) {
          setTimeout(() => {
            focusedElement.style.outline = '';
            focusedElement.style.outlineOffset = '';
          }, 100);
        }
      }
    });
  }

  // Show instant loading state
  showInstantLoading(element) {
    element.classList.add('loading');
    element.style.pointerEvents = 'none';
    
    // Remove after short delay
    setTimeout(() => {
      element.classList.remove('loading');
      element.style.pointerEvents = '';
    }, 300);
  }

  // Instant page transition effect
  showInstantTransition() {
    const main = document.querySelector('.admin-main');
    if (main) {
      main.style.opacity = '0.7';
      main.style.transform = 'translateY(-5px)';
      
      setTimeout(() => {
        main.style.opacity = '1';
        main.style.transform = 'translateY(0)';
      }, 50);
    }
  }

  // Preload hover states
  preloadHoverStates() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      // Force browser to prepare hover states
      link.addEventListener('mouseenter', () => {
        link.style.willChange = 'background-color, transform, color';
      });
      
      link.addEventListener('mouseleave', () => {
        link.style.willChange = 'auto';
      });
    });
  }
}

export default new InstantFeedback();