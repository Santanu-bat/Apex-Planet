// Global Variables
let cart = [];
let products = [];
let currentFilter = 'all';
let isLoading = false;

// DOM Elements
const loadingScreen = document.getElementById('loading-screen');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const themeToggle = document.getElementById('theme-toggle');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const cartClose = document.getElementById('cart-close');
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const backToTop = document.getElementById('back-to-top');
const productsGrid = document.getElementById('products-grid');
const loadMoreBtn = document.getElementById('load-more');
const contactForm = document.getElementById('contact-form');
const checkoutBtn = document.getElementById('checkout-btn');

// Sample Products Data
const sampleProducts = [
    {
        id: 1,
        name: "iPhone 15 Pro Max",
        category: "smartphones",
        price: 1199,
        originalPrice: 1299,
        image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop&crop=center",
        description: "The most advanced iPhone with titanium design and A17 Pro chip.",
        rating: 4.9,
        reviews: 1250,
        badge: "New"
    },
    {
        id: 2,
        name: "MacBook Pro 16\"",
        category: "laptops",
        price: 2499,
        originalPrice: 2699,
        image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop&crop=center",
        description: "Supercharged by M3 Pro and M3 Max chips for extreme performance.",
        rating: 4.8,
        reviews: 890,
        badge: "Popular"
    },
    {
        id: 3,
        name: "AirPods Pro (2nd Gen)",
        category: "accessories",
        price: 249,
        originalPrice: 279,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop&crop=center",
        description: "Active Noise Cancellation and Spatial Audio for immersive sound.",
        rating: 4.7,
        reviews: 2100,
        badge: "Sale"
    },
    {
        id: 4,
        name: "Samsung Galaxy S24 Ultra",
        category: "smartphones",
        price: 1299,
        originalPrice: 1399,
        image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop&crop=center",
        description: "AI-powered smartphone with S Pen and 200MP camera.",
        rating: 4.6,
        reviews: 1580,
        badge: "Hot"
    },
    {
        id: 5,
        name: "Dell XPS 13 Plus",
        category: "laptops",
        price: 1399,
        originalPrice: 1599,
        image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=300&fit=crop&crop=center",
        description: "Ultra-thin laptop with InfinityEdge display and premium design.",
        rating: 4.5,
        reviews: 720,
        badge: "Featured"
    },
    {
        id: 6,
        name: "Sony WH-1000XM5",
        category: "accessories",
        price: 399,
        originalPrice: 449,
        image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&h=300&fit=crop&crop=center",
        description: "Industry-leading noise canceling headphones with premium sound.",
        rating: 4.8,
        reviews: 1890,
        badge: "Bestseller"
    },
    {
        id: 7,
        name: "iPad Pro 12.9\"",
        category: "accessories",
        price: 1099,
        originalPrice: 1199,
        image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&crop=center",
        description: "The ultimate iPad experience with M2 chip and Liquid Retina XDR display.",
        rating: 4.9,
        reviews: 950,
        badge: "Pro"
    },
    {
        id: 8,
        name: "Google Pixel 8 Pro",
        category: "smartphones",
        price: 999,
        originalPrice: 1099,
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop&crop=center",
        description: "AI-first smartphone with advanced computational photography.",
        rating: 4.4,
        reviews: 680,
        badge: "AI"
    },
    {
        id: 9,
        name: "Surface Laptop Studio",
        category: "laptops",
        price: 1599,
        originalPrice: 1799,
        image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=300&fit=crop&crop=center",
        description: "The most powerful Surface laptop with unique design and performance.",
        rating: 4.3,
        reviews: 420,
        badge: "Creative"
    }
];

// Onboarding Variables
let currentOnboardingStep = 1;
const totalOnboardingSteps = 5;
let onboardingCompleted = false;
let appInitialized = false;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    if (appInitialized) {
        return;
    }
    appInitialized = true;
    window.appInitialized = true; // Expose to other scripts
    console.log('Initializing app...');
    
    // App build versioning and one-time storage migration to clear inflated/legacy state
    const APP_VERSION = '1.0.1';
    const savedVersion = localStorage.getItem('app_version');
    if (savedVersion !== APP_VERSION) {
        // Clear gamification-related localStorage to prevent inflated levels/points from older builds
        try {
            ['userProfile','userStreaks','dailyChallenges','lastChallengeDate'].forEach(k => localStorage.removeItem(k));
        } catch (e) {
            console.warn('Storage migration cleanup failed:', e);
        }
        localStorage.setItem('app_version', APP_VERSION);
    }
    
    // Check if onboarding was completed before
    const hasCompletedOnboarding = localStorage.getItem('onboarding_completed');
    console.log('Onboarding completed:', hasCompletedOnboarding);
    
    // Initialize products
    products = [...sampleProducts];
    
    // Setup event listeners
    setupEventListeners();
    
    // Load initial products
    loadProducts();
    
    // Initialize animations
    initializeAnimations();
    
    // Load cart from localStorage
    loadCartFromStorage();
    
    // Initialize theme
    initializeTheme();
    
    // Initialize enhanced features
    initializeEnhancedFeatures();
    
    // Simulate loading
    setTimeout(() => {
        console.log('Loading complete, checking onboarding...');
        loadingScreen.classList.add('hidden');
        
        // Show onboarding if not completed
        if (!hasCompletedOnboarding) {
            console.log('Starting onboarding...');
            
            // Reset onboarding state
            currentOnboardingStep = 1;
            
            // Ensure all steps are properly reset
            const allSteps = document.querySelectorAll('.onboarding-step');
            console.log('Found onboarding steps:', allSteps.length);
            
            allSteps.forEach((step, index) => {
                step.classList.remove('active', 'prev');
                if (index === 0) {
                    step.classList.add('active');
                    console.log('Set first step as active');
                }
            });
            
            showOnboarding();
        } else {
            console.log('Onboarding already completed, skipping...');
            document.body.style.overflow = 'visible';
        }
    }, 1500);
}

// Onboarding Functions
function showOnboarding() {
    const onboardingOverlay = document.getElementById('onboarding-overlay');
    if (onboardingOverlay) {
        onboardingOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        updateOnboardingProgress();
    }
}

function hideOnboarding() {
    const onboardingOverlay = document.getElementById('onboarding-overlay');
    if (onboardingOverlay) {
        onboardingOverlay.classList.remove('active');
        document.body.style.overflow = 'visible';
    }
}

function nextStep() {
    console.log('nextStep called, current step:', currentOnboardingStep);
    console.log('Total steps:', totalOnboardingSteps);
    
    if (currentOnboardingStep < totalOnboardingSteps) {
        // Hide current step
        const currentStep = document.querySelector(`.onboarding-step[data-step="${currentOnboardingStep}"]`);
        console.log('Current step element found:', currentStep);
        
        if (currentStep) {
            currentStep.classList.remove('active');
            console.log('Removed active from step', currentOnboardingStep);
        }
        
        // Move to next step
        currentOnboardingStep++;
        console.log('Moving to step:', currentOnboardingStep);
        
        // Show next step immediately (no timeout)
        const nextStepElement = document.querySelector(`.onboarding-step[data-step="${currentOnboardingStep}"]`);
        console.log('Next step element found:', nextStepElement);
        
        if (nextStepElement) {
            // Remove active from all steps first
            document.querySelectorAll('.onboarding-step').forEach(step => {
                step.classList.remove('active', 'prev');
            });
            
            // Add active to the next step
            nextStepElement.classList.add('active');
            console.log('Added active to step', currentOnboardingStep);
        }
        
        updateOnboardingProgress();
    } else {
        console.log('Completing onboarding');
        completeOnboarding();
    }
}

function skipOnboarding() {
    completeOnboarding();
}

function completeOnboarding() {
    // Mark onboarding as completed
    localStorage.setItem('onboarding_completed', 'true');
    onboardingCompleted = true;
    
    // Hide onboarding
    hideOnboarding();
    
    // Show success notification
    setTimeout(() => {
        showNotification('Welcome to TechStore! Start exploring our amazing products.', 'success');
    }, 500);
}

function updateOnboardingProgress() {
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
        const progressPercentage = (currentOnboardingStep / totalOnboardingSteps) * 100;
        progressFill.style.width = `${progressPercentage}%`;
    }
}

function resetOnboarding() {
    localStorage.removeItem('onboarding_completed');
    currentOnboardingStep = 1;
    onboardingCompleted = false;
    
    // Reset all steps
    document.querySelectorAll('.onboarding-step').forEach(step => {
        step.classList.remove('active', 'prev');
    });
    
    // Show first step
    const firstStep = document.querySelector('.onboarding-step[data-step="1"]');
    if (firstStep) {
        firstStep.classList.add('active');
    }
    
    updateOnboardingProgress();
    showOnboarding();
}

// Make functions globally available
window.nextStep = nextStep;
window.skipOnboarding = skipOnboarding;
window.completeOnboarding = completeOnboarding;
window.resetOnboarding = resetOnboarding;

function setupEventListeners() {
    // Navigation
    navToggle.addEventListener('click', toggleMobileMenu);
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Cart
    cartBtn.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCart();
    });
    
    // Back to top
    backToTop.addEventListener('click', scrollToTop);
    
    // Scroll events
    window.addEventListener('scroll', handleScroll);
    
    // Product filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => filterProducts(e.target.dataset.filter));
    });
    
    // Load more products
    loadMoreBtn.addEventListener('click', loadMoreProducts);
    
    // Contact form
    contactForm.addEventListener('submit', handleContactForm);
    
    // Checkout
    checkoutBtn.addEventListener('click', handleCheckout);
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = e.target.getAttribute('href');
            scrollToSection(target.substring(1));
            closeMobileMenu();
        });
    });
    
    // Newsletter form
    document.querySelector('.newsletter-form').addEventListener('submit', handleNewsletter);
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
}

// Navigation Functions
function toggleMobileMenu() {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'visible';
}

function closeMobileMenu() {
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
    document.body.style.overflow = 'visible';
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offsetTop = section.offsetTop - 70; // Account for fixed navbar
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });
    }
}

// Theme Functions
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    // Add transition effect
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 300);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Product Functions
function loadProducts(filter = 'all', append = false) {
    const filteredProducts = filter === 'all' ? products : products.filter(p => p.category === filter);
    
    if (!append) {
        productsGrid.innerHTML = '';
    }
    
    filteredProducts.forEach((product, index) => {
        const productCard = createProductCard(product);
        productCard.style.animationDelay = `${index * 0.1}s`;
        productsGrid.appendChild(productCard);
    });
    
    // Show/hide load more button
    loadMoreBtn.style.display = filteredProducts.length >= 6 ? 'inline-flex' : 'none';
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.category = product.category;
    card.dataset.productId = product.id;
    
    const stars = '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating));
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-badge">${product.badge}</div>
            <div class="product-actions">
                <button class="action-btn" onclick="toggleWishlist(${product.id})" title="Add to Wishlist">
                    <i class="far fa-heart"></i>
                </button>
                <button class="action-btn" onclick="quickView(${product.id})" title="Quick View">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-rating">
                <div class="stars">
                    ${stars.split('').map(star => `<span class="star">${star}</span>`).join('')}
                </div>
                <span class="rating-text">${product.rating} (${product.reviews} reviews)</span>
            </div>
            <div class="product-footer">
                <div class="product-price">
                    <span class="current-price">$${product.price}</span>
                    ${product.originalPrice > product.price ? `<span class="original-price">$${product.originalPrice}</span>` : ''}
                </div>
                <button class="add-to-cart" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                    Add to Cart
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function filterProducts(filter) {
    currentFilter = filter;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });
    
    // Filter and display products
    loadProducts(filter);
    
    // Animate product cards
    setTimeout(() => {
        document.querySelectorAll('.product-card').forEach((card, index) => {
            card.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s forwards`;
        });
    }, 100);
}

function loadMoreProducts() {
    if (isLoading) return;
    
    isLoading = true;
    loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    
    // Simulate API call
    setTimeout(() => {
        const moreProducts = generateMoreProducts();
        products.push(...moreProducts);
        loadProducts(currentFilter, true);
        
        loadMoreBtn.innerHTML = 'Load More Products';
        isLoading = false;
    }, 1000);
}

function generateMoreProducts() {
    // Generate additional sample products
    const categories = ['smartphones', 'laptops', 'accessories'];
    const brands = ['Apple', 'Samsung', 'Google', 'Dell', 'HP', 'Sony', 'Bose'];
    const adjectives = ['Pro', 'Ultra', 'Max', 'Plus', 'Elite', 'Premium', 'Advanced'];
    
    return Array.from({ length: 3 }, (_, i) => ({
        id: products.length + i + 1,
        name: `${brands[Math.floor(Math.random() * brands.length)]} ${adjectives[Math.floor(Math.random() * adjectives.length)]}`,
        category: categories[Math.floor(Math.random() * categories.length)],
        price: Math.floor(Math.random() * 2000) + 200,
        originalPrice: Math.floor(Math.random() * 2000) + 300,
        image: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000000)}?w=400&h=300&fit=crop&crop=center`,
        description: "Premium quality product with advanced features and modern design.",
        rating: (Math.random() * 2 + 3).toFixed(1),
        reviews: Math.floor(Math.random() * 1000) + 100,
        badge: ['New', 'Popular', 'Sale', 'Hot'][Math.floor(Math.random() * 4)]
    }));
}

// Cart Functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    saveCartToStorage();
    showNotification(`${product.name} added to cart!`, 'success');
    
    // Add animation to cart button
    cartBtn.classList.add('bounce');
    setTimeout(() => cartBtn.classList.remove('bounce'), 300);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    saveCartToStorage();
    showNotification('Item removed from cart', 'info');
}

function updateCartQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = Math.max(0, quantity);
        if (item.quantity === 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
            saveCartToStorage();
        }
    }
}

function updateCartUI() {
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'block' : 'none';
    
    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '0.00';
        checkoutBtn.disabled = true;
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price} x ${item.quantity}</div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
    checkoutBtn.disabled = false;
}

function openCart() {
    cartModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartModal.classList.remove('active');
    document.body.style.overflow = 'visible';
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

function handleCheckout() {
    if (cart.length === 0) return;
    
    showNotification('Redirecting to checkout...', 'info');
    
    // Simulate checkout process
    setTimeout(() => {
        cart = [];
        updateCartUI();
        saveCartToStorage();
        closeCart();
        showNotification('Order placed successfully! Thank you for your purchase.', 'success');
    }, 2000);
}

// Utility Functions

function handleScroll() {
    const scrollTop = window.pageYOffset;
    
    // Show/hide back to top button
    if (scrollTop > 300) {
        backToTop.classList.add('visible');
    } else {
        backToTop.classList.remove('visible');
    }
    
    // Update active navigation link
    const sections = ['home', 'products', 'about', 'contact'];
    const navLinks = document.querySelectorAll('.nav-link');
    
    sections.forEach((sectionId, index) => {
        const section = document.getElementById(sectionId);
        if (section) {
            const sectionTop = section.offsetTop - 100;
            const sectionBottom = sectionTop + section.offsetHeight;
            
            if (scrollTop >= sectionTop && scrollTop < sectionBottom) {
                navLinks.forEach(link => link.classList.remove('active'));
                const activeLink = document.querySelector(`[href="#${sectionId}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        }
    });
    
    // Parallax effect for hero section
    const hero = document.querySelector('.hero');
    if (hero && scrollTop < hero.offsetHeight) {
        hero.style.transform = `translateY(${scrollTop * 0.5}px)`;
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Simulate form submission
    showNotification('Sending message...', 'info');
    
    setTimeout(() => {
        showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
        e.target.reset();
    }, 2000);
}

function handleNewsletter(e) {
    e.preventDefault();
    
    const email = e.target.querySelector('input[type="email"]').value;
    
    if (email) {
        showNotification('Successfully subscribed to newsletter!', 'success');
        e.target.reset();
    }
}

function handleKeyboardNavigation(e) {
    // ESC key to close modals
    if (e.key === 'Escape') {
        closeCart();
        closeMobileMenu();
    }
    
    // Enter key for buttons
    if (e.key === 'Enter' && e.target.classList.contains('btn')) {
        e.target.click();
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius-lg);
        padding: 1rem;
        box-shadow: var(--shadow-xl);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => removeNotification(notification));
    
    // Auto remove after 5 seconds
    setTimeout(() => removeNotification(notification), 5000);
}

function removeNotification(notification) {
    if (notification && notification.parentNode) {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
}

// Animation Functions
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                
                // Animate counters
                if (entry.target.classList.contains('stat-number')) {
                    animateCounter(entry.target);
                }
            }
        });
    }, observerOptions);
    
    // Observe elements
    document.querySelectorAll('.feature-card, .product-card, .stat-number, .about-image, .contact-item').forEach(el => {
        observer.observe(el);
    });
}

function animateCounter(element) {
    const target = parseInt(element.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// Performance Optimization
function debounce(func, wait) {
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

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Optimize scroll handler
window.addEventListener('scroll', throttle(handleScroll, 16));

// Lazy loading for images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
}

// Initialize lazy loading
document.addEventListener('DOMContentLoaded', initializeLazyLoading);

// Service Worker Registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Error Handling - Simplified to prevent notification spam
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    // Only show error notification for critical errors, not all errors
    if (e.error && e.error.message && !e.error.message.includes('Script error')) {
        console.warn('Non-critical error caught:', e.error.message);
    }
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    // Prevent default to avoid uncaught promise rejection errors
    e.preventDefault();
});

// Export functions for global access
window.scrollToSection = scrollToSection;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.toggleWishlist = toggleWishlist;
window.quickView = quickView;
window.handleProductSearch = handleProductSearch;
window.showNotification = showNotification;
window.createProductCard = createProductCard;

// FAQ Functionality
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all FAQ items
            faqItems.forEach(faqItem => {
                faqItem.classList.remove('active');
            });
            
            // Open clicked item if it wasn't active
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// Enhanced Scroll Animations
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                
                // Animate counters
                if (entry.target.classList.contains('stat-number')) {
                    animateCounter(entry.target);
                }
                
                // Stagger animations for grids
                if (entry.target.classList.contains('testimonials-grid') || 
                    entry.target.classList.contains('blog-grid') ||
                    entry.target.classList.contains('brands-grid')) {
                    animateGridItems(entry.target);
                }
            }
        });
    }, observerOptions);
    
    // Observe elements
    const elementsToObserve = [
        '.feature-card', '.product-card', '.stat-number', '.about-image', 
        '.contact-item', '.testimonial-card', '.blog-card', '.faq-item',
        '.brand-item', '.testimonials-grid', '.blog-grid', '.brands-grid'
    ];
    
    elementsToObserve.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            observer.observe(el);
        });
    });
}

function animateGridItems(grid) {
    const items = grid.children;
    Array.from(items).forEach((item, index) => {
        setTimeout(() => {
            item.style.animation = `fadeInUp 0.6s ease-out forwards`;
        }, index * 100);
    });
}

// Enhanced Product Search and Filtering
function initializeProductSearch() {
    // Create search input
    const searchContainer = document.createElement('div');
    searchContainer.className = 'product-search-container';
    searchContainer.innerHTML = `
        <div class="search-input-group">
            <i class="fas fa-search"></i>
            <input type="text" id="product-search" placeholder="Search products..." />
            <button id="clear-search" class="clear-search" style="display: none;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    const productFilters = document.querySelector('.product-filters');
    productFilters.parentNode.insertBefore(searchContainer, productFilters);
    
    const searchInput = document.getElementById('product-search');
    const clearButton = document.getElementById('clear-search');
    
    searchInput.addEventListener('input', debounce(handleProductSearch, 300));
    clearButton.addEventListener('click', clearProductSearch);
}

function handleProductSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const clearButton = document.getElementById('clear-search');
    
    if (searchTerm) {
        clearButton.style.display = 'block';
        filterProductsBySearch(searchTerm);
    } else {
        clearButton.style.display = 'none';
        loadProducts(currentFilter);
    }
}

function clearProductSearch() {
    const searchInput = document.getElementById('product-search');
    const clearButton = document.getElementById('clear-search');
    
    searchInput.value = '';
    clearButton.style.display = 'none';
    loadProducts(currentFilter);
}

function filterProductsBySearch(searchTerm) {
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    displayFilteredProducts(filteredProducts);
}

function displayFilteredProducts(filteredProducts) {
    productsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try adjusting your search terms or filters</p>
            </div>
        `;
        return;
    }
    
    filteredProducts.forEach((product, index) => {
        const productCard = createProductCard(product);
        productCard.style.animationDelay = `${index * 0.1}s`;
        productsGrid.appendChild(productCard);
    });
}

// Wishlist Functionality
let wishlist = [];

function initializeWishlist() {
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
        wishlist = JSON.parse(savedWishlist);
    }
}

function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingIndex = wishlist.findIndex(item => item.id === productId);
    
    if (existingIndex > -1) {
        wishlist.splice(existingIndex, 1);
        showNotification(`${product.name} removed from wishlist`, 'info');
    } else {
        wishlist.push(product);
        showNotification(`${product.name} added to wishlist!`, 'success');
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistUI();
}

function updateWishlistUI() {
    // Update wishlist icons in product cards
    document.querySelectorAll('.action-btn').forEach(btn => {
        const productId = parseInt(btn.getAttribute('onclick').match(/\d+/)[0]);
        const icon = btn.querySelector('i');
        
        if (btn.getAttribute('title') === 'Add to Wishlist') {
            const isInWishlist = wishlist.some(item => item.id === productId);
            icon.className = isInWishlist ? 'fas fa-heart' : 'far fa-heart';
            btn.style.color = isInWishlist ? '#ec4899' : '';
        }
    });
}

// Product Comparison
let compareList = [];

function addToCompare(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (compareList.length >= 3) {
        showNotification('You can compare up to 3 products only', 'info');
        return;
    }
    
    if (compareList.some(item => item.id === productId)) {
        showNotification('Product already in comparison', 'info');
        return;
    }
    
    compareList.push(product);
    showNotification(`${product.name} added to comparison`, 'success');
    updateCompareUI();
}

function removeFromCompare(productId) {
    compareList = compareList.filter(item => item.id !== productId);
    updateCompareUI();
}

function updateCompareUI() {
    // This would update a comparison widget/modal
    console.log('Compare list updated:', compareList);
}

// Enhanced Newsletter Functionality
function initializeNewsletterForms() {
    const newsletterForms = document.querySelectorAll('.newsletter-form, .newsletter-signup');
    
    newsletterForms.forEach(form => {
        form.addEventListener('submit', handleNewsletterSubmission);
    });
}

function handleNewsletterSubmission(e) {
    e.preventDefault();
    
    const email = e.target.querySelector('input[type="email"]').value;
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // Simulate API call
    showNotification('Subscribing...', 'info');
    
    setTimeout(() => {
        showNotification('Successfully subscribed to newsletter!', 'success');
        e.target.reset();
        
        // Store subscription in localStorage
        const subscriptions = JSON.parse(localStorage.getItem('newsletter_subscriptions') || '[]');
        if (!subscriptions.includes(email)) {
            subscriptions.push(email);
            localStorage.setItem('newsletter_subscriptions', JSON.stringify(subscriptions));
        }
    }, 2000);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Product Quick View Modal
function quickView(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const modal = createQuickViewModal(product);
    document.body.appendChild(modal);
    
    // Show modal
    setTimeout(() => {
        modal.classList.add('active');
    }, 10);
    
    // Close modal functionality
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => closeQuickView(modal));
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeQuickView(modal);
    });
}

function createQuickViewModal(product) {
    const modal = document.createElement('div');
    modal.className = 'modal quick-view-modal';
    
    const stars = '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating));
    
    modal.innerHTML = `
        <div class="modal-content quick-view-content">
            <div class="modal-header">
                <h3>Quick View</h3>
                <button class="modal-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="quick-view-grid">
                    <div class="quick-view-image">
                        <img src="${product.image}" alt="${product.name}">
                    </div>
                    <div class="quick-view-info">
                        <div class="product-category">${product.category}</div>
                        <h2>${product.name}</h2>
                        <div class="product-rating">
                            <div class="stars">
                                ${stars.split('').map(star => `<span class="star">${star}</span>`).join('')}
                            </div>
                            <span class="rating-text">${product.rating} (${product.reviews} reviews)</span>
                        </div>
                        <p class="product-description">${product.description}</p>
                        <div class="product-price">
                            <span class="current-price">${product.price}</span>
                            ${product.originalPrice > product.price ? `<span class="original-price">${product.originalPrice}</span>` : ''}
                        </div>
                        <div class="quick-view-actions">
                            <button class="btn btn-primary" onclick="addToCart(${product.id}); closeQuickView(this.closest('.modal'))">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                            <button class="btn btn-outline" onclick="toggleWishlist(${product.id})">
                                <i class="far fa-heart"></i> Wishlist
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return modal;
}

function closeQuickView(modal) {
    modal.classList.remove('active');
    setTimeout(() => {
        if (modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    }, 300);
}

// Enhanced Theme System
function initializeAdvancedTheme() {
    // Auto theme based on time
    const hour = new Date().getHours();
    const savedTheme = localStorage.getItem('theme');
    
    if (!savedTheme) {
        const autoTheme = (hour >= 6 && hour < 18) ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', autoTheme);
        localStorage.setItem('theme', autoTheme);
        updateThemeIcon(autoTheme);
    }
    
    // System theme preference
    if (window.matchMedia && !savedTheme) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const systemTheme = mediaQuery.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', systemTheme);
        localStorage.setItem('theme', systemTheme);
        updateThemeIcon(systemTheme);
        
        mediaQuery.addEventListener('change', (e) => {
            if (!localStorage.getItem('theme-manual')) {
                const newTheme = e.matches ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                updateThemeIcon(newTheme);
            }
        });
    }
}

// Performance Monitoring
function initializePerformanceMonitoring() {
    // Monitor page load performance
    window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
        
        // Log to analytics (in real app)
        if (perfData.loadEventEnd - perfData.loadEventStart > 3000) {
            console.warn('Slow page load detected');
        }
    });
    
    // Monitor memory usage
    if ('memory' in performance) {
        setInterval(() => {
            const memory = performance.memory;
            if (memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
                console.warn('High memory usage detected');
            }
        }, 30000);
    }
}

// Advanced Error Handling
function initializeAdvancedErrorHandling() {
    // Capture and log JavaScript errors
    window.addEventListener('error', (e) => {
        console.error('JavaScript Error:', {
            message: e.message,
            filename: e.filename,
            lineno: e.lineno,
            colno: e.colno,
            error: e.error
        });
        
        // In production, send to error tracking service
        // sendErrorToService(e);
    });
    
    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (e) => {
        console.error('Unhandled Promise Rejection:', e.reason);
        
        // Prevent the default browser behavior
        e.preventDefault();
        
        // Show user-friendly message
        showNotification('Something went wrong. Please try again.', 'error');
    });
}

// Initialize all new features
function initializeEnhancedFeatures() {
    initializeFAQ();
    initializeScrollAnimations();
    initializeProductSearch();
    initializeWishlist();
    initializeNewsletterForms();
    initializeAdvancedTheme();
    initializePerformanceMonitoring();
    initializeAdvancedErrorHandling();
}


// Add CSS for new features
const enhancedStyles = document.createElement('style');
enhancedStyles.textContent = `
    /* Product Search Styles */
    .product-search-container {
        margin-bottom: 2rem;
        display: flex;
        justify-content: center;
    }
    
    .search-input-group {
        position: relative;
        max-width: 400px;
        width: 100%;
    }
    
    .search-input-group i {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-muted);
    }
    
    .search-input-group input {
        width: 100%;
        padding: 0.875rem 1rem 0.875rem 3rem;
        background: var(--bg-card);
        border: 2px solid var(--border-color);
        border-radius: var(--border-radius-lg);
        color: var(--text-primary);
        font-size: 1rem;
        transition: var(--transition-fast);
    }
    
    .search-input-group input:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }
    
    .clear-search {
        position: absolute;
        right: 0.5rem;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0.5rem;
        border-radius: 50%;
        transition: var(--transition-fast);
    }
    
    .clear-search:hover {
        background: var(--bg-secondary);
        color: var(--text-primary);
    }
    
    .no-products {
        grid-column: 1 / -1;
        text-align: center;
        padding: 4rem 2rem;
        color: var(--text-muted);
    }
    
    .no-products i {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
    
    .no-products h3 {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        color: var(--text-secondary);
    }
    
    /* Quick View Modal Styles */
    .quick-view-content {
        max-width: 800px;
        width: 95%;
    }
    
    .quick-view-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
        align-items: start;
    }
    
    .quick-view-image img {
        width: 100%;
        height: 300px;
        object-fit: cover;
        border-radius: var(--border-radius-lg);
    }
    
    .quick-view-info {
        padding: 1rem 0;
    }
    
    .quick-view-info .product-category {
        color: var(--primary-color);
        font-size: 0.875rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 0.5rem;
    }
    
    .quick-view-info h2 {
        font-size: 1.5rem;
        font-weight: 600;
        margin-bottom: 1rem;
        line-height: 1.3;
    }
    
    .quick-view-info .product-rating {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .quick-view-info .product-description {
        color: var(--text-secondary);
        line-height: 1.6;
        margin-bottom: 1.5rem;
    }
    
    .quick-view-info .product-price {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 2rem;
    }
    
    .quick-view-info .current-price {
        font-size: 2rem;
        font-weight: 700;
        color: var(--primary-color);
    }
    
    .quick-view-info .original-price {
        font-size: 1.25rem;
        color: var(--text-muted);
        text-decoration: line-through;
    }
    
    .quick-view-actions {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
    }
    
    @media (max-width: 768px) {
        .quick-view-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
        }
        
        .quick-view-image img {
            height: 250px;
        }
        
        .search-input-group {
            max-width: 100%;
        }
    }
`;

document.head.appendChild(enhancedStyles);

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .notification {
        font-family: 'Inter', sans-serif;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex: 1;
    }
    
    .notification-success {
        border-left: 4px solid #10b981;
    }
    
    .notification-error {
        border-left: 4px solid #ef4444;
    }
    
    .notification-info {
        border-left: 4px solid #3b82f6;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 4px;
        transition: var(--transition-fast);
    }
    
    .notification-close:hover {
        background: var(--bg-secondary);
        color: var(--text-primary);
    }
    
    .animate-in {
        animation: fadeInUp 0.6s ease-out forwards;
    }
    
    .bounce {
        animation: bounce 0.3s ease;
    }
    
    @keyframes bounce {
        0%, 20%, 60%, 100% {
            transform: translateY(0);
        }
        40% {
            transform: translateY(-10px);
        }
        80% {
            transform: translateY(-5px);
        }
    }
`;

document.head.appendChild(notificationStyles);