/**
 * Modern Portfolio JavaScript
 * Handles theme switching, smooth scrolling, animations, and interactive elements
 */

// ===== UTILITY FUNCTIONS =====
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// ===== THEME MANAGEMENT =====
class ThemeManager {
  constructor() {
    this.themeToggle = $('.theme-toggle');
    this.themeIcon = $('.theme-icon');
    this.currentTheme = localStorage.getItem('theme') || 'dark';
    
    this.init();
  }
  
  init() {
    this.setTheme(this.currentTheme);
    this.bindEvents();
  }
  
  bindEvents() {
    this.themeToggle?.addEventListener('click', () => {
      this.toggleTheme();
    });
  }
  
  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    this.currentTheme = theme;
    
    if (this.themeIcon) {
      this.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
    
    // Dispatch custom event for other components
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
  }
  
  toggleTheme() {
    const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
  }
}

// ===== SMOOTH SCROLLING & NAVIGATION =====
class NavigationManager {
  constructor() {
    this.header = $('.site-header');
    this.navLinks = $$('.main-navigation a[href^="#"]');
    this.mobileToggle = $('.mobile-menu-toggle');
    this.navigation = $('.main-navigation');
    this.mobileClose = $('.mobile-menu-close');
    this.backToTop = $('.back-to-top');
    
    this.init();
  }
  
  init() {
    this.bindEvents();
    this.handleScroll();
  }
  
  bindEvents() {
    // Smooth scrolling for navigation links
    this.navLinks.forEach(link => {
      link.addEventListener('click', this.handleNavClick.bind(this));
    });
    
    // Mobile menu toggle
    this.mobileToggle?.addEventListener('click', this.toggleMobileMenu.bind(this));
    
    // Mobile menu close button
    this.mobileClose?.addEventListener('click', this.closeMobileMenu.bind(this));
    
    // Back to top button
    this.backToTop?.addEventListener('click', this.scrollToTop.bind(this));
    
    // Scroll events
    window.addEventListener('scroll', throttle(this.handleScroll.bind(this), 16));
    
    // Close mobile menu on outside click
    document.addEventListener('click', this.handleOutsideClick.bind(this));
    
    // Handle escape key for mobile menu
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    
    // Listen for theme changes to update header background
    window.addEventListener('themeChanged', this.handleScroll.bind(this));
  }
  
  handleNavClick(e) {
    const href = e.currentTarget.getAttribute('href');
    
    if (href?.startsWith('#')) {
      e.preventDefault();
      const target = $(href);
      
      if (target) {
        const headerHeight = this.header.offsetHeight;
        const targetPosition = target.offsetTop - headerHeight - 20;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
        
        // Close mobile menu if open
        this.closeMobileMenu();
        
        // Update active link
        this.updateActiveNavLink(href);
      }
    }
  }
  
  toggleMobileMenu() {
    const isExpanded = this.mobileToggle.getAttribute('aria-expanded') === 'true';
    this.mobileToggle.setAttribute('aria-expanded', !isExpanded);
    this.navigation.classList.toggle('mobile-open');
    document.body.classList.toggle('mobile-menu-open');
  }
  
  closeMobileMenu() {
    this.mobileToggle?.setAttribute('aria-expanded', 'false');
    this.navigation?.classList.remove('mobile-open');
    document.body.classList.remove('mobile-menu-open');
  }
  
  handleOutsideClick(e) {
    if (!this.navigation?.contains(e.target) && !this.mobileToggle?.contains(e.target)) {
      this.closeMobileMenu();
    }
  }
  
  handleKeyDown(e) {
    if (e.key === 'Escape') {
      this.closeMobileMenu();
    }
  }
  
  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
  
  handleScroll() {
    const scrollY = window.scrollY;
    
    // Header background opacity based on theme
    if (this.header) {
      const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
      
      if (isDarkTheme) {
        this.header.style.background = scrollY > 50 
          ? 'rgba(10, 10, 10, 0.98)' 
          : 'rgba(10, 10, 10, 0.95)';
      } else {
        this.header.style.background = scrollY > 50 
          ? 'rgba(255, 255, 255, 0.98)' 
          : 'rgba(255, 255, 255, 0.95)';
      }
    }
    
    // Show/hide back to top button
    if (this.backToTop) {
      this.backToTop.style.opacity = scrollY > 300 ? '1' : '0';
      this.backToTop.style.pointerEvents = scrollY > 300 ? 'auto' : 'none';
    }
    
    // Update active navigation link
    this.updateActiveNavigation();
  }
  
  updateActiveNavigation() {
    const sections = $$('section[id]');
    const scrollPos = window.scrollY + this.header.offsetHeight + 100;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      const navLink = $(`.main-navigation a[href="#${sectionId}"]`);
      
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        this.updateActiveNavLink(`#${sectionId}`);
      }
    });
  }
  
  updateActiveNavLink(activeHref) {
    this.navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === activeHref) {
        link.classList.add('active');
      }
    });
  }
}

// ===== SCROLL ANIMATIONS =====
class AnimationManager {
  constructor() {
    this.animatedElements = $$('[data-animate]');
    this.observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
    
    this.init();
  }
  
  init() {
    if ('IntersectionObserver' in window) {
      this.createObserver();
    } else {
      // Fallback for older browsers
      this.animatedElements.forEach(el => {
        el.classList.add('animate-fade-in-up');
      });
    }
  }
  
  createObserver() {
    this.observer = new IntersectionObserver(
      this.handleIntersection.bind(this),
      this.observerOptions
    );
    
    this.animatedElements.forEach(el => {
      this.observer.observe(el);
    });
  }
  
  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const animationType = element.getAttribute('data-animate') || 'fade-in-up';
        const delay = element.getAttribute('data-delay') || '0';
        
        setTimeout(() => {
          element.classList.add(`animate-${animationType}`);
        }, parseInt(delay));
        
        this.observer.unobserve(element);
      }
    });
  }
}

// ===== FORM HANDLING =====
class FormManager {
  constructor() {
    this.contactForm = $('.form');
    this.formInputs = $$('.form-input, .form-textarea');
    
    this.init();
  }
  
  init() {
    if (this.contactForm) {
      this.bindEvents();
    }
  }
  
  bindEvents() {
    this.contactForm.addEventListener('submit', this.handleSubmit.bind(this));
    
    this.formInputs.forEach(input => {
      input.addEventListener('blur', this.validateField.bind(this));
      input.addEventListener('input', this.clearErrors.bind(this));
    });
  }
  
  handleSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(this.contactForm);
    const isValid = this.validateForm();
    
    if (isValid) {
      this.submitForm(formData);
    }
  }
  
  validateForm() {
    let isValid = true;
    
    this.formInputs.forEach(input => {
      if (!this.validateField({ target: input })) {
        isValid = false;
      }
    });
    
    return isValid;
  }
  
  validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    const fieldName = field.name;
    const errorElement = $(`#${fieldName}-error`);
    
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = `${this.getFieldLabel(fieldName)} is required.`;
    }
    
    // Email validation
    if (fieldName === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address.';
      }
    }
    
    // Display error
    if (errorElement) {
      errorElement.textContent = errorMessage;
      field.classList.toggle('error', !isValid);
    }
    
    return isValid;
  }
  
  clearErrors(e) {
    const field = e.target;
    const errorElement = $(`#${field.name}-error`);
    
    if (errorElement) {
      errorElement.textContent = '';
      field.classList.remove('error');
    }
  }
  
  getFieldLabel(fieldName) {
    const labels = {
      name: 'Name',
      email: 'Email',
      message: 'Message'
    };
    return labels[fieldName] || fieldName;
  }
  
  async submitForm(formData) {
    const submitButton = $('.form-submit');
    const originalText = submitButton.textContent;
    
    try {
      // Show loading state
      submitButton.textContent = 'Sending...';
      submitButton.disabled = true;
      
      // Simulate form submission (replace with actual endpoint)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success message
      this.showMessage('Thank you! Your message has been sent successfully.', 'success');
      this.contactForm.reset();
      
    } catch (error) {
      // Show error message
      this.showMessage('Sorry, there was an error sending your message. Please try again.', 'error');
    } finally {
      // Reset button
      submitButton.textContent = originalText;
      submitButton.disabled = false;
    }
  }
  
  showMessage(message, type) {
    // Create or update message element
    let messageEl = $('.form-message');
    
    if (!messageEl) {
      messageEl = document.createElement('div');
      messageEl.className = 'form-message';
      this.contactForm.appendChild(messageEl);
    }
    
    messageEl.textContent = message;
    messageEl.className = `form-message ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      messageEl.remove();
    }, 5000);
  }
}

// ===== PROJECT INTERACTIONS =====
class ProjectManager {
  constructor() {
    this.projectCards = $$('.project-card');
    this.init();
  }
  
  init() {
    this.bindEvents();
  }
  
  bindEvents() {
    this.projectCards.forEach(card => {
      card.addEventListener('mouseenter', this.handleMouseEnter.bind(this));
      card.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
      card.addEventListener('click', this.handleClick.bind(this));
      card.addEventListener('keydown', this.handleKeyDown.bind(this));
    });
  }
  
  handleMouseEnter(e) {
    const card = e.currentTarget;
    const icon = card.querySelector('.project-icon');
    
    if (icon) {
      icon.style.transform = 'scale(1.1) rotate(5deg)';
    }
  }
  
  handleMouseLeave(e) {
    const card = e.currentTarget;
    const icon = card.querySelector('.project-icon');
    
    if (icon) {
      icon.style.transform = 'scale(1) rotate(0deg)';
    }
  }
  
  handleClick(e) {
    const card = e.currentTarget;
    const link = card.querySelector('.project-link');
    
    if (link && !e.target.closest('.project-link')) {
      link.click();
    }
  }
  
  handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.handleClick(e);
    }
  }
}

// ===== PERFORMANCE MONITORING =====
class PerformanceManager {
  constructor() {
    this.init();
  }
  
  init() {
    // Log page load performance
    window.addEventListener('load', () => {
      if ('performance' in window) {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('Page Load Time:', perfData.loadEventEnd - perfData.fetchStart + 'ms');
      }
    });
    
    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            if (entry.duration > 50) {
              console.warn('Long task detected:', entry.duration + 'ms');
            }
          });
        });
        observer.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        // PerformanceObserver not supported for longtask
      }
    }
  }
}

// ===== ACCESSIBILITY ENHANCEMENTS =====
class AccessibilityManager {
  constructor() {
    this.init();
  }
  
  init() {
    this.handleReducedMotion();
    this.improveFocus();
    this.announcePageChanges();
  }
  
  handleReducedMotion() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      document.body.classList.add('reduced-motion');
    }
  }
  
  improveFocus() {
    // Add focus indicators for keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });
    
    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });
  }
  
  announcePageChanges() {
    // Create live region for screen readers
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.id = 'live-region';
    document.body.appendChild(liveRegion);
  }
  
  announce(message) {
    const liveRegion = $('#live-region');
    if (liveRegion) {
      liveRegion.textContent = message;
    }
  }
}

// ===== MAIN APPLICATION =====
class PortfolioApp {
  constructor() {
    this.components = {};
    this.init();
  }
  
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', this.initializeComponents.bind(this));
    } else {
      this.initializeComponents();
    }
  }
  
  initializeComponents() {
    try {
      // Initialize all components
      this.components.theme = new ThemeManager();
      this.components.navigation = new NavigationManager();
      this.components.animation = new AnimationManager();
      this.components.form = new FormManager();
      this.components.project = new ProjectManager();
      this.components.performance = new PerformanceManager();
      this.components.accessibility = new AccessibilityManager();
      
      // Add data-animate attributes to elements for animation
      this.setupAnimations();
      
      console.log('Portfolio app initialized successfully');
      
    } catch (error) {
      console.error('Error initializing portfolio app:', error);
    }
  }
  
  setupAnimations() {
    // Add animation attributes to elements
    const animationConfig = [
      { selector: '.hero-content', animation: 'fade-in-up', delay: '200' },
      { selector: '.about-text', animation: 'fade-in-left', delay: '100' },
      { selector: '.about-stats', animation: 'fade-in-right', delay: '300' },
      { selector: '.skill-category', animation: 'fade-in-up', delay: '200' },
      { selector: '.project-card', animation: 'fade-in-up', delay: '100' },
      { selector: '.contact-content', animation: 'fade-in-up', delay: '200' }
    ];
    
    animationConfig.forEach(({ selector, animation, delay }, index) => {
      const elements = $$(selector);
      elements.forEach((el, i) => {
        el.setAttribute('data-animate', animation);
        el.setAttribute('data-delay', (parseInt(delay) + (i * 100)).toString());
      });
    });
  }
}

// ===== INITIALIZE APPLICATION =====
const app = new PortfolioApp();

// ===== GLOBAL ERROR HANDLING =====
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled promise rejection:', e.reason);
});

// ===== EXPORT FOR TESTING =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ThemeManager,
    NavigationManager,
    AnimationManager,
    FormManager,
    ProjectManager,
    PerformanceManager,
    AccessibilityManager,
    PortfolioApp
  };
}
