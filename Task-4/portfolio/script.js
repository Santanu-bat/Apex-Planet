// Portfolio Interactive Features
class Portfolio {
  constructor() {
    this.init();
  }

  init() {
    this.setupScrollEffects();
    this.setupMobileMenu();
    this.setupAnimations();
    this.setupParallax();
    this.setupTypewriter();
  }

  // Scroll Effects
  setupScrollEffects() {
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      
      // Header background opacity
      if (currentScrollY > 50) {
        header.style.background = 'rgba(10, 15, 28, 0.95)';
      } else {
        header.style.background = 'rgba(10, 15, 28, 0.8)';
      }

      // Hide/show header on scroll
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        header.style.transform = 'translateY(-100%)';
      } else {
        header.style.transform = 'translateY(0)';
      }

      lastScrollY = currentScrollY;
    });

    // Intersection Observer for animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.timeline-item, .stat-item, .skill-category').forEach(el => {
      observer.observe(el);
    });
  }

  // Mobile Menu
  setupMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileToggle.classList.toggle('active');
      });

      // Close menu when clicking on a link
      document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('active');
          mobileToggle.classList.remove('active');
        });
      });
    }
  }

  // Animations
  setupAnimations() {
    // Add CSS for mobile menu
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        .nav-links {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: rgba(10, 15, 28, 0.98);
          backdrop-filter: blur(20px);
          border-top: 1px solid var(--border);
          flex-direction: column;
          padding: 1rem 0;
          transform: translateY(-100%);
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }
        
        .nav-links.active {
          display: flex;
          transform: translateY(0);
          opacity: 1;
          visibility: visible;
        }
        
        .mobile-toggle.active span:nth-child(1) {
          transform: rotate(45deg) translate(5px, 5px);
        }
        
        .mobile-toggle.active span:nth-child(2) {
          opacity: 0;
        }
        
        .mobile-toggle.active span:nth-child(3) {
          transform: rotate(-45deg) translate(7px, -6px);
        }
        
        .animate-in {
          animation: slideInUp 0.6s ease forwards;
        }
        
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      }
    `;
    document.head.appendChild(style);

    // Stagger animation for timeline items
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, index) => {
      item.style.animationDelay = `${index * 0.2}s`;
    });

    // Stagger animation for skill tags
    const skillTags = document.querySelectorAll('.skill-tag');
    skillTags.forEach((tag, index) => {
      tag.style.animationDelay = `${index * 0.1}s`;
      tag.addEventListener('mouseenter', () => {
        tag.style.transform = 'translateY(-2px) scale(1.05)';
      });
      tag.addEventListener('mouseleave', () => {
        tag.style.transform = 'translateY(0) scale(1)';
      });
    });
  }

  // Parallax Effect
  setupParallax() {
    const floatingElements = document.querySelectorAll('.float-item');
    
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -0.5;
      
      floatingElements.forEach((element, index) => {
        const speed = (index + 1) * 0.2;
        element.style.transform = `translateY(${rate * speed}px)`;
      });
    });

    // Mouse parallax for hero section
    const hero = document.querySelector('.hero');
    const avatar = document.querySelector('.avatar');
    
    if (hero && avatar) {
      hero.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        
        const xPos = (clientX / innerWidth - 0.5) * 20;
        const yPos = (clientY / innerHeight - 0.5) * 20;
        
        avatar.style.transform = `translate(-50%, -50%) translate(${xPos}px, ${yPos}px)`;
      });
      
      hero.addEventListener('mouseleave', () => {
        avatar.style.transform = 'translate(-50%, -50%)';
      });
    }
  }

  // Typewriter Effect
  setupTypewriter() {
    const typewriterElement = document.querySelector('.hero-title');
    if (!typewriterElement) return;

    const text = typewriterElement.textContent;
    typewriterElement.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
      if (i < text.length) {
        typewriterElement.textContent += text.charAt(i);
        i++;
        setTimeout(typeWriter, 25);
      }
    };
    
    // Start typewriter effect after a delay
    setTimeout(typeWriter, 500);
  }
}

// Utility Functions
class Utils {
  static throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// Smooth Scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Loading Animation
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
  
  // Add loading styles
  const loadingStyle = document.createElement('style');
  loadingStyle.textContent = `
    body:not(.loaded) {
      overflow: hidden;
    }
    
    body:not(.loaded) .hero-content > * {
      opacity: 0;
      transform: translateY(30px);
    }
    
    body.loaded .hero-content > * {
      animation: fadeInUp 0.8s ease forwards;
    }
    
    body.loaded .hero-badge { animation-delay: 0.2s; }
    body.loaded .hero-title { animation-delay: 0.4s; }
    body.loaded .hero-description { animation-delay: 0.6s; }
    body.loaded .hero-actions { animation-delay: 0.8s; }
    body.loaded .hero-visual { animation-delay: 1s; }
    
    @keyframes fadeInUp {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(loadingStyle);
});

// Performance optimization
const optimizePerformance = () => {
  // Lazy load images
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

  // Reduce motion for users who prefer it
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.setProperty('--animation-duration', '0.01ms');
  }
};

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new Portfolio();
  optimizePerformance();
});

// Handle resize events
window.addEventListener('resize', Utils.debounce(() => {
  // Recalculate any size-dependent features
  console.log('Window resized');
}, 250));

// Add custom cursor effect
document.addEventListener('mousemove', (e) => {
  const cursor = document.querySelector('.custom-cursor');
  if (cursor) {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  }
});

// Keyboard navigation improvements
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    document.body.classList.add('keyboard-navigation');
  }
});

document.addEventListener('mousedown', () => {
  document.body.classList.remove('keyboard-navigation');
});

// Add focus styles for keyboard navigation
const keyboardStyle = document.createElement('style');
keyboardStyle.textContent = `
  .keyboard-navigation *:focus {
    outline: 2px solid var(--accent-primary);
    outline-offset: 2px;
  }
`;
document.head.appendChild(keyboardStyle);