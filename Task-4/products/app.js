// EliteStore - Premium Product Showcase
class ProductStore {
  constructor() {
    this.products = [];
    this.filteredProducts = [];
    this.cart = JSON.parse(localStorage.getItem('elitestore_cart')) || [];
    this.favorites = JSON.parse(localStorage.getItem('elitestore_favorites')) || [];
    this.currentView = 'grid';
    this.currentSort = 'featured';
    this.filters = {
      category: 'all',
      minPrice: 0,
      maxPrice: 2000,
      minRating: 0,
      search: ''
    };
    
    this.init();
  }

  async init() {
    this.setupEventListeners();
    this.setupIntersectionObserver();
    await this.loadProducts();
    this.renderProducts();
    this.updateStats();
    this.updateCartUI();
    this.initializePriceSlider();
    this.startAnimations();
  }

  // Event Listeners Setup
  setupEventListeners() {
    // Search
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    
    searchInput.addEventListener('input', this.debounce((e) => {
      this.filters.search = e.target.value;
      this.applyFilters();
    }, 300));

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      this.filters.search = '';
      this.applyFilters();
    });

    // View Toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchView(e.target.dataset.view);
      });
    });

    // Quick Filter Chips
    document.querySelectorAll('.quick-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const filter = e.currentTarget.dataset.filter;
        this.setQuickFilter(filter);
      });
    });

    // Category Select
    document.getElementById('categorySelect').addEventListener('click', () => {
      this.toggleCustomSelect('categorySelect');
    });

    // Category Search
    document.getElementById('categorySearch').addEventListener('input', (e) => {
      this.filterCategoryOptions(e.target.value);
    });

    // Price Range Inputs
    document.getElementById('minPriceInput').addEventListener('input', this.debounce((e) => {
      this.filters.minPrice = parseFloat(e.target.value) || 0;
      this.updatePriceSlider();
      this.applyFilters();
    }, 300));

    document.getElementById('maxPriceInput').addEventListener('input', this.debounce((e) => {
      this.filters.maxPrice = parseFloat(e.target.value) || 2000;
      this.updatePriceSlider();
      this.applyFilters();
    }, 300));

    // Dual Range Slider
    document.getElementById('minRange').addEventListener('input', (e) => {
      this.filters.minPrice = parseFloat(e.target.value);
      document.getElementById('minPriceInput').value = this.filters.minPrice;
      this.updateSliderRange();
      this.applyFilters();
    });

    document.getElementById('maxRange').addEventListener('input', (e) => {
      this.filters.maxPrice = parseFloat(e.target.value);
      document.getElementById('maxPriceInput').value = this.filters.maxPrice;
      this.updateSliderRange();
      this.applyFilters();
    });

    // Price Presets
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const min = parseFloat(e.target.dataset.min);
        const max = parseFloat(e.target.dataset.max);
        this.setPriceRange(min, max);
      });
    });

    // Rating Filter
    document.querySelectorAll('input[name="rating"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const rating = parseFloat(e.target.value);
        this.setRatingFilter(rating);
      });
    });

    // Sort Options
    document.querySelectorAll('input[name="sort"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.setSortOption(e.target.value);
      });
    });

    // Reset All Filters
    document.getElementById('resetAllFilters').addEventListener('click', () => {
      this.resetAllFilters();
    });

    // Cart
    document.getElementById('cartBtn').addEventListener('click', () => {
      this.toggleCart();
    });

    document.getElementById('closeCart').addEventListener('click', () => {
      this.closeCart();
    });

    document.getElementById('addAllToCart').addEventListener('click', () => {
      this.addAllToCart();
    });

    // Modal
    document.getElementById('closeModal').addEventListener('click', () => {
      this.closeModal();
    });

    document.getElementById('quickViewModal').addEventListener('click', (e) => {
      if (e.target.id === 'quickViewModal') {
        this.closeModal();
      }
    });

    // Back to Top
    document.getElementById('backToTop').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.custom-select')) {
        document.querySelectorAll('.custom-select').forEach(select => {
          select.classList.remove('active');
        });
      }
    });

    // Scroll events
    window.addEventListener('scroll', this.throttle(() => {
      this.handleScroll();
    }, 100));

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
      }
      if (e.key === 'Escape') {
        this.closeModal();
        this.closeCart();
      }
    });
  }

  // Intersection Observer for animations
  setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationDelay = `${Math.random() * 0.3}s`;
          entry.target.classList.add('animate-in');
        }
      });
    }, { threshold: 0.1 });

    // Observe product cards as they're created
    this.observer = observer;
  }

  // Load Products Data
  async loadProducts() {
    // Show loading state
    document.getElementById('loadingState').style.display = 'flex';
    
    // Simulate API call with realistic delay
    await this.delay(1500);
    
    // Generate realistic product data
    this.products = this.generateProducts();
    this.filteredProducts = [...this.products];
    
    // Hide loading state
    document.getElementById('loadingState').style.display = 'none';
    
    // Populate category filter
    this.populateCategoryFilter();
  }

  // Generate realistic product data
  generateProducts() {
    const categories = [
      'Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 
      'Beauty', 'Automotive', 'Toys', 'Health', 'Jewelry'
    ];
    
    const productNames = {
      'Electronics': [
        'Premium Wireless Headphones', 'Smart Watch Pro', '4K Ultra Monitor', 
        'Gaming Mechanical Keyboard', 'Wireless Charging Pad', 'Bluetooth Speaker',
        'Smartphone Camera Lens', 'Tablet Stand Pro', 'USB-C Hub', 'Smart Home Hub'
      ],
      'Fashion': [
        'Designer Leather Jacket', 'Luxury Silk Scarf', 'Premium Denim Jeans',
        'Cashmere Sweater', 'Designer Handbag', 'Leather Boots',
        'Silk Dress', 'Wool Coat', 'Designer Sunglasses', 'Luxury Watch'
      ],
      'Home & Garden': [
        'Smart Air Purifier', 'Ergonomic Office Chair', 'LED Floor Lamp',
        'Ceramic Dinnerware Set', 'Memory Foam Mattress', 'Robot Vacuum',
        'Indoor Plant Collection', 'Smart Thermostat', 'Kitchen Appliance Set', 'Outdoor Furniture'
      ],
      'Sports': [
        'Professional Tennis Racket', 'Yoga Mat Premium', 'Running Shoes Pro',
        'Fitness Tracker', 'Resistance Bands Set', 'Dumbbells Set',
        'Cycling Helmet', 'Swimming Goggles', 'Basketball', 'Golf Club Set'
      ],
      'Books': [
        'Programming Masterclass', 'Design Thinking Guide', 'Business Strategy Book',
        'Self-Help Bestseller', 'Science Fiction Novel', 'History Encyclopedia',
        'Cookbook Collection', 'Art Techniques Manual', 'Philosophy Essays', 'Biography Collection'
      ],
      'Beauty': [
        'Luxury Skincare Set', 'Professional Makeup Kit', 'Hair Styling Tools',
        'Organic Face Mask', 'Premium Perfume', 'Anti-Aging Serum',
        'Nail Care Set', 'Spa Treatment Kit', 'Essential Oils Collection', 'Beauty Mirror LED'
      ],
      'Automotive': [
        'Car Dashboard Camera', 'Wireless Car Charger', 'Premium Car Mats',
        'LED Headlight Kit', 'Car Air Freshener', 'Tire Pressure Monitor',
        'Car Phone Mount', 'Bluetooth Car Adapter', 'Emergency Kit', 'Car Vacuum Cleaner'
      ],
      'Toys': [
        'Educational Building Blocks', 'Remote Control Drone', 'Art Supply Kit',
        'Board Game Collection', 'Stuffed Animal Premium', 'Puzzle Set',
        'Science Experiment Kit', 'Musical Instrument Toy', 'Action Figure Set', 'Craft Kit'
      ],
      'Health': [
        'Digital Blood Pressure Monitor', 'Massage Gun Pro', 'Vitamin Supplement Set',
        'Air Quality Monitor', 'Sleep Tracking Device', 'Meditation Cushion',
        'Protein Powder Premium', 'First Aid Kit', 'Posture Corrector', 'Aromatherapy Diffuser'
      ],
      'Jewelry': [
        'Diamond Engagement Ring', 'Gold Necklace Chain', 'Silver Bracelet Set',
        'Pearl Earrings', 'Luxury Watch Collection', 'Gemstone Ring',
        'Designer Cufflinks', 'Charm Bracelet', 'Statement Necklace', 'Wedding Band Set'
      ]
    };

    const products = [];
    let id = 1;

    categories.forEach(category => {
      const names = productNames[category];
      names.forEach(name => {
        const basePrice = Math.floor(Math.random() * 1800) + 50;
        const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 30) + 10 : 0;
        const currentPrice = discount > 0 ? basePrice * (1 - discount / 100) : basePrice;
        const rating = (Math.random() * 2 + 3).toFixed(1); // 3.0 to 5.0
        const reviewCount = Math.floor(Math.random() * 500) + 10;

        products.push({
          id: id++,
          name,
          category,
          description: this.generateDescription(name, category),
          price: currentPrice,
          originalPrice: discount > 0 ? basePrice : null,
          discount: discount || null,
          rating: parseFloat(rating),
          reviewCount,
          image: this.generateImagePlaceholder(category, name),
          inStock: Math.random() > 0.1, // 90% in stock
          featured: Math.random() > 0.8, // 20% featured
          isNew: Math.random() > 0.85, // 15% new
          tags: this.generateTags(category)
        });
      });
    });

    return products.sort(() => Math.random() - 0.5); // Shuffle
  }

  generateDescription(name, category) {
    const descriptions = {
      'Electronics': 'High-quality electronic device with advanced features and premium build quality.',
      'Fashion': 'Stylish and comfortable fashion item made from premium materials.',
      'Home & Garden': 'Essential home item designed for comfort and functionality.',
      'Sports': 'Professional-grade sports equipment for optimal performance.',
      'Books': 'Comprehensive guide with expert insights and practical knowledge.',
      'Beauty': 'Premium beauty product with natural ingredients and proven results.',
      'Automotive': 'High-quality automotive accessory for enhanced driving experience.',
      'Toys': 'Educational and entertaining toy designed for safe play and learning.',
      'Health': 'Health and wellness product designed for optimal well-being.',
      'Jewelry': 'Elegant jewelry piece crafted with attention to detail and quality.'
    };
    return descriptions[category] || 'Premium quality product with exceptional value.';
  }

  generateImagePlaceholder(category, productName = '') {
    // Enhanced color schemes for different categories
    const categoryColors = {
      'Electronics': {
        primary: '1e40af', // Blue
        secondary: '3b82f6',
        accent: 'fbbf24'
      },
      'Fashion': {
        primary: '7c3aed', // Purple
        secondary: 'a855f7',
        accent: 'f472b6'
      },
      'Home & Garden': {
        primary: '059669', // Green
        secondary: '10b981',
        accent: 'fbbf24'
      },
      'Sports': {
        primary: 'dc2626', // Red
        secondary: 'ef4444',
        accent: 'ffffff'
      },
      'Books': {
        primary: '7c2d12', // Brown
        secondary: 'a16207',
        accent: 'fbbf24'
      },
      'Beauty': {
        primary: 'be185d', // Pink
        secondary: 'ec4899',
        accent: 'fbbf24'
      },
      'Automotive': {
        primary: '374151', // Gray
        secondary: '6b7280',
        accent: 'fbbf24'
      },
      'Toys': {
        primary: 'ea580c', // Orange
        secondary: 'fb923c',
        accent: 'fbbf24'
      },
      'Health': {
        primary: '0d9488', // Teal
        secondary: '14b8a6',
        accent: 'ffffff'
      },
      'Jewelry': {
        primary: '7c3aed', // Purple
        secondary: 'a855f7',
        accent: 'fbbf24'
      }
    };

    const colors = categoryColors[category] || categoryColors['Electronics'];
    
    // Generate specific icons and layouts based on product names
    let iconSVG = '';
    let productLabel = category;
    
    // Specific product customizations
    if (productName.toLowerCase().includes('watch')) {
      productLabel = 'Smart Watch Pro';
      iconSVG = `
        <circle cx="150" cy="100" r="35" fill="none" stroke="#${colors.accent}" stroke-width="3"/>
        <circle cx="150" cy="100" r="25" fill="#${colors.secondary}"/>
        <line x1="150" y1="100" x2="150" y2="85" stroke="#${colors.accent}" stroke-width="2"/>
        <line x1="150" y1="100" x2="160" y2="100" stroke="#${colors.accent}" stroke-width="2"/>
        <rect x="135" y="65" width="30" height="8" rx="4" fill="#${colors.accent}"/>
        <rect x="135" y="127" width="30" height="8" rx="4" fill="#${colors.accent}"/>
      `;
    } else if (productName.toLowerCase().includes('lamp')) {
      productLabel = 'LED Floor Lamp';
      iconSVG = `
        <rect x="145" y="160" width="10" height="30" fill="#${colors.secondary}"/>
        <ellipse cx="150" cy="80" rx="40" ry="25" fill="#${colors.accent}" opacity="0.8"/>
        <path d="M120 80 Q150 50 180 80 Q150 110 120 80" fill="#${colors.secondary}"/>
        <circle cx="150" cy="80" r="8" fill="#${colors.primary}"/>
        <line x1="130" y1="70" x2="170" y2="70" stroke="#${colors.accent}" stroke-width="2"/>
        <line x1="130" y1="90" x2="170" y2="90" stroke="#${colors.accent}" stroke-width="2"/>
      `;
    } else if (productName.toLowerCase().includes('air purifier')) {
      productLabel = 'Smart Air Purifier';
      iconSVG = `
        <rect x="120" y="120" width="60" height="60" rx="8" fill="#${colors.secondary}"/>
        <rect x="130" y="130" width="40" height="40" rx="4" fill="#${colors.primary}"/>
        <circle cx="150" cy="150" r="12" fill="#${colors.accent}"/>
        <path d="M100 100 Q150 80 200 100" stroke="#${colors.accent}" stroke-width="2" fill="none" opacity="0.7"/>
        <path d="M105 110 Q150 90 195 110" stroke="#${colors.accent}" stroke-width="2" fill="none" opacity="0.5"/>
        <path d="M110 120 Q150 100 190 120" stroke="#${colors.accent}" stroke-width="2" fill="none" opacity="0.3"/>
      `;
    } else if (productName.toLowerCase().includes('headphones')) {
      productLabel = 'Premium Headphones';
      iconSVG = `
        <path d="M120 100 Q120 70 150 70 Q180 70 180 100" stroke="#${colors.secondary}" stroke-width="6" fill="none"/>
        <circle cx="120" cy="110" r="15" fill="#${colors.primary}"/>
        <circle cx="180" cy="110" r="15" fill="#${colors.primary}"/>
        <circle cx="120" cy="110" r="8" fill="#${colors.accent}"/>
        <circle cx="180" cy="110" r="8" fill="#${colors.accent}"/>
      `;
    } else if (productName.toLowerCase().includes('monitor')) {
      productLabel = '4K Ultra Monitor';
      iconSVG = `
        <rect x="110" y="80" width="80" height="50" rx="4" fill="#${colors.primary}"/>
        <rect x="115" y="85" width="70" height="40" rx="2" fill="#${colors.accent}"/>
        <rect x="145" y="130" width="10" height="15" fill="#${colors.secondary}"/>
        <rect x="130" y="145" width="40" height="5" rx="2" fill="#${colors.secondary}"/>
        <text x="150" y="108" text-anchor="middle" fill="#${colors.primary}" font-size="8" font-weight="bold">4K</text>
      `;
    } else if (productName.toLowerCase().includes('speaker')) {
      productLabel = 'Bluetooth Speaker';
      iconSVG = `
        <rect x="125" y="90" width="50" height="30" rx="15" fill="#${colors.primary}"/>
        <circle cx="140" cy="105" r="8" fill="#${colors.secondary}"/>
        <circle cx="160" cy="105" r="8" fill="#${colors.secondary}"/>
        <circle cx="140" cy="105" r="4" fill="#${colors.accent}"/>
        <circle cx="160" cy="105" r="4" fill="#${colors.accent}"/>
        <path d="M180 95 Q190 105 180 115" stroke="#${colors.accent}" stroke-width="2" fill="none"/>
        <path d="M185 90 Q200 105 185 120" stroke="#${colors.accent}" stroke-width="2" fill="none"/>
      `;
    } else if (productName.toLowerCase().includes('outdoor furniture')) {
      productLabel = 'Outdoor Furniture';
      iconSVG = `
        <rect x="120" y="120" width="60" height="40" rx="4" fill="#${colors.secondary}"/>
        <rect x="125" y="115" width="50" height="8" rx="4" fill="#${colors.primary}"/>
        <circle cx="130" cy="165" r="6" fill="#${colors.accent}"/>
        <circle cx="170" cy="165" r="6" fill="#${colors.accent}"/>
        <rect x="130" y="160" width="40" height="4" fill="#${colors.secondary}"/>
        <path d="M110 90 Q150 70 190 90" stroke="#${colors.accent}" stroke-width="2" fill="none" opacity="0.6"/>
        <circle cx="150" cy="85" r="15" fill="#${colors.accent}" opacity="0.3"/>
      `;
    } else if (productName.toLowerCase().includes('kitchen appliance')) {
      productLabel = 'Kitchen Appliance Set';
      iconSVG = `
        <rect x="130" y="100" width="40" height="50" rx="6" fill="#${colors.secondary}"/>
        <rect x="135" y="105" width="30" height="20" rx="3" fill="#${colors.primary}"/>
        <circle cx="150" cy="115" r="8" fill="#${colors.accent}"/>
        <rect x="140" y="130" width="20" height="3" fill="#${colors.accent}"/>
        <rect x="140" y="135" width="20" height="3" fill="#${colors.accent}"/>
        <rect x="140" y="140" width="20" height="3" fill="#${colors.accent}"/>
        <circle cx="165" cy="110" r="3" fill="#${colors.accent}"/>
      `;
    } else if (productName.toLowerCase().includes('robot vacuum')) {
      productLabel = 'Robot Vacuum';
      iconSVG = `
        <circle cx="150" cy="120" r="35" fill="#${colors.secondary}"/>
        <circle cx="150" cy="120" r="25" fill="#${colors.primary}"/>
        <circle cx="150" cy="120" r="15" fill="#${colors.accent}"/>
        <circle cx="140" cy="110" r="3" fill="#${colors.secondary}"/>
        <circle cx="160" cy="110" r="3" fill="#${colors.secondary}"/>
        <rect x="145" y="100" width="10" height="6" rx="3" fill="#${colors.accent}"/>
        <path d="M120 140 Q150 160 180 140" stroke="#${colors.accent}" stroke-width="2" fill="none" opacity="0.7"/>
      `;
    } else if (productName.toLowerCase().includes('ceramic dinnerware')) {
      productLabel = 'Ceramic Dinnerware Set';
      iconSVG = `
        <circle cx="150" cy="110" r="30" fill="none" stroke="#${colors.secondary}" stroke-width="3"/>
        <circle cx="150" cy="110" r="20" fill="none" stroke="#${colors.primary}" stroke-width="2"/>
        <circle cx="150" cy="110" r="10" fill="#${colors.accent}"/>
        <rect x="140" y="140" width="20" height="15" rx="2" fill="#${colors.secondary}"/>
        <rect x="142" y="142" width="16" height="11" rx="1" fill="#${colors.primary}"/>
        <circle cx="130" cy="130" r="8" fill="#${colors.accent}" opacity="0.6"/>
        <circle cx="170" cy="130" r="8" fill="#${colors.accent}" opacity="0.6"/>
      `;
    } else if (productName.toLowerCase().includes('indoor plant')) {
      productLabel = 'Indoor Plant Collection';
      iconSVG = `
        <rect x="140" y="140" width="20" height="25" rx="10" fill="#${colors.secondary}"/>
        <ellipse cx="150" cy="100" rx="25" ry="35" fill="#${colors.accent}" opacity="0.8"/>
        <path d="M130 110 Q150 80 170 110" fill="#${colors.primary}"/>
        <path d="M135 120 Q150 90 165 120" fill="#${colors.primary}"/>
        <circle cx="150" cy="105" r="4" fill="#${colors.accent}"/>
        <line x1="150" y1="105" x2="150" y2="95" stroke="#${colors.secondary}" stroke-width="2"/>
        <circle cx="125" cy="125" r="12" fill="#${colors.accent}" opacity="0.4"/>
        <circle cx="175" cy="125" r="12" fill="#${colors.accent}" opacity="0.4"/>
      `;
    } else if (productName.toLowerCase().includes('smart thermostat')) {
      productLabel = 'Smart Thermostat';
      iconSVG = `
        <rect x="125" y="90" width="50" height="50" rx="8" fill="#${colors.secondary}"/>
        <rect x="130" y="95" width="40" height="40" rx="6" fill="#${colors.primary}"/>
        <circle cx="150" cy="115" r="15" fill="#${colors.accent}"/>
        <circle cx="150" cy="115" r="8" fill="#${colors.secondary}"/>
        <text x="150" y="120" text-anchor="middle" fill="#${colors.primary}" font-size="8" font-weight="bold">72°</text>
        <rect x="140" y="145" width="20" height="4" rx="2" fill="#${colors.accent}"/>
        <circle cx="135" cy="105" r="2" fill="#${colors.accent}"/>
        <circle cx="165" cy="105" r="2" fill="#${colors.accent}"/>
      `;
    } else if (productName.toLowerCase().includes('ergonomic office chair')) {
      productLabel = 'Ergonomic Office Chair';
      iconSVG = `
        <rect x="130" y="120" width="40" height="35" rx="8" fill="#${colors.secondary}"/>
        <rect x="135" y="90" width="30" height="35" rx="15" fill="#${colors.primary}"/>
        <circle cx="150" cy="160" r="8" fill="#${colors.accent}"/>
        <rect x="145" y="155" width="10" height="20" fill="#${colors.secondary}"/>
        <line x1="135" y1="175" x2="165" y2="175" stroke="#${colors.accent}" stroke-width="3"/>
        <circle cx="130" cy="180" r="4" fill="#${colors.accent}"/>
        <circle cx="150" cy="180" r="4" fill="#${colors.accent}"/>
        <circle cx="170" cy="180" r="4" fill="#${colors.accent}"/>
        <rect x="125" y="100" width="8" height="25" rx="4" fill="#${colors.accent}"/>
        <rect x="167" y="100" width="8" height="25" rx="4" fill="#${colors.accent}"/>
      `;
    } else if (productName.toLowerCase().includes('memory foam mattress')) {
      productLabel = 'Memory Foam Mattress';
      iconSVG = `
        <rect x="110" y="120" width="80" height="30" rx="6" fill="#${colors.secondary}"/>
        <rect x="115" y="115" width="70" height="8" rx="4" fill="#${colors.primary}"/>
        <rect x="120" y="110" width="60" height="8" rx="4" fill="#${colors.accent}"/>
        <circle cx="130" cy="135" r="3" fill="#${colors.accent}" opacity="0.6"/>
        <circle cx="145" cy="130" r="3" fill="#${colors.accent}" opacity="0.6"/>
        <circle cx="160" cy="135" r="3" fill="#${colors.accent}" opacity="0.6"/>
        <circle cx="175" cy="130" r="3" fill="#${colors.accent}" opacity="0.6"/>
        <path d="M120 125 Q130 120 140 125 Q150 130 160 125 Q170 120 180 125" stroke="#${colors.primary}" stroke-width="2" fill="none" opacity="0.8"/>
        <rect x="115" y="150" width="70" height="4" rx="2" fill="#${colors.secondary}"/>
      `;
    } else {
      // Default category icon
      const categoryIcons = {
        'Electronics': `<rect x="130" y="90" width="40" height="25" rx="3" fill="#${colors.secondary}"/><circle cx="150" cy="102" r="6" fill="#${colors.accent}"/>`,
        'Fashion': `<path d="M130 90 Q150 70 170 90 L165 120 L135 120 Z" fill="#${colors.secondary}"/><circle cx="150" cy="100" r="4" fill="#${colors.accent}"/>`,
        'Home & Garden': `<rect x="130" y="100" width="40" height="30" fill="#${colors.secondary}"/><polygon points="130,100 150,80 170,100" fill="#${colors.accent}"/>`,
        'Sports': `<circle cx="150" cy="100" r="20" fill="#${colors.secondary}"/><path d="M140 100 L160 100 M150 90 L150 110" stroke="#${colors.accent}" stroke-width="3"/>`,
        'Books': `<rect x="135" y="85" width="30" height="35" fill="#${colors.secondary}"/><line x1="140" y1="95" x2="160" y2="95" stroke="#${colors.accent}" stroke-width="2"/>`,
        'Beauty': `<circle cx="150" cy="100" r="18" fill="#${colors.secondary}"/><circle cx="150" cy="100" r="10" fill="#${colors.accent}"/>`,
        'Automotive': `<rect x="125" y="95" width="50" height="20" rx="10" fill="#${colors.secondary}"/><circle cx="135" cy="115" r="6" fill="#${colors.accent}"/><circle cx="165" cy="115" r="6" fill="#${colors.accent}"/>`,
        'Toys': `<rect x="135" y="90" width="30" height="25" fill="#${colors.secondary}"/><circle cx="150" cy="102" r="8" fill="#${colors.accent}"/>`,
        'Health': `<path d="M150 85 L155 95 L165 95 L157 103 L160 113 L150 108 L140 113 L143 103 L135 95 L145 95 Z" fill="#${colors.secondary}"/>`,
        'Jewelry': `<circle cx="150" cy="100" r="15" fill="none" stroke="#${colors.secondary}" stroke-width="3"/><circle cx="150" cy="100" r="6" fill="#${colors.accent}"/>`
      };
      iconSVG = categoryIcons[category] || categoryIcons['Electronics'];
    }

    // Create SVG string and properly encode it
    const svgString = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#${colors.primary};stop-opacity:1" />
          <stop offset="100%" style="stop-color:#${colors.secondary};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="300" height="200" fill="url(#grad)"/>
      ${iconSVG}
      <text x="50%" y="170" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Inter" font-size="12" font-weight="600">${productLabel}</text>
    </svg>`;

    // Properly encode the SVG for data URL
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
  }

  generateTags(category) {
    const tagMap = {
      'Electronics': ['tech', 'gadget', 'smart'],
      'Fashion': ['style', 'trendy', 'premium'],
      'Home & Garden': ['home', 'comfort', 'design'],
      'Sports': ['fitness', 'active', 'performance'],
      'Books': ['knowledge', 'learning', 'education'],
      'Beauty': ['skincare', 'cosmetics', 'wellness'],
      'Automotive': ['car', 'vehicle', 'accessories'],
      'Toys': ['kids', 'fun', 'educational'],
      'Health': ['wellness', 'fitness', 'care'],
      'Jewelry': ['luxury', 'elegant', 'precious']
    };
    return tagMap[category] || ['quality', 'premium'];
  }

  // Filtering and Sorting
  applyFilters() {
    let filtered = [...this.products];

    // Search filter
    if (this.filters.search) {
      const searchTerm = this.filters.search.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    // Category filter
    if (this.filters.category !== 'all') {
      filtered = filtered.filter(product => product.category === this.filters.category);
    }

    // Price filter
    filtered = filtered.filter(product => 
      product.price >= this.filters.minPrice && product.price <= this.filters.maxPrice
    );

    // Rating filter
    if (this.filters.minRating > 0) {
      filtered = filtered.filter(product => product.rating >= this.filters.minRating);
    }

    this.filteredProducts = filtered;
    this.applySorting();
    this.renderProducts();
    this.updateProductsCount();
  }

  applySorting() {
    switch (this.currentSort) {
      case 'price-low':
        this.filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        this.filteredProducts.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        this.filteredProducts.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        this.filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
        this.filteredProducts.sort((a, b) => b.isNew - a.isNew);
        break;
      case 'featured':
      default:
        this.filteredProducts.sort((a, b) => b.featured - a.featured);
        break;
    }
  }

  // UI Rendering
  renderProducts() {
    const grid = document.getElementById('productsGrid');
    const emptyState = document.getElementById('emptyState');

    if (this.filteredProducts.length === 0) {
      grid.innerHTML = '';
      emptyState.classList.remove('hidden');
      document.getElementById('addAllToCart').disabled = true;
      return;
    }

    emptyState.classList.add('hidden');
    document.getElementById('addAllToCart').disabled = false;

    // Add staggered animation delay
    grid.innerHTML = this.filteredProducts.map((product, index) => 
      this.createProductHTML(product, index)
    ).join('');

    // Setup product event listeners
    this.setupProductEventListeners();

    // Observe new product cards for animations
    grid.querySelectorAll('.product-card').forEach(card => {
      this.observer.observe(card);
    });
  }

  createProductHTML(product, index) {
    const isInCart = this.cart.some(item => item.id === product.id);
    const isFavorite = this.favorites.includes(product.id);
    
    return `
      <div class="product-card" data-product-id="${product.id}" style="animation-delay: ${index * 0.1}s">
        ${product.discount ? `<div class="product-badge">-${product.discount}%</div>` : ''}
        ${product.isNew ? `<div class="product-badge" style="background: var(--gradient-secondary)">New</div>` : ''}
        
        <div class="product-actions">
          <button class="product-action-btn favorite ${isFavorite ? 'active' : ''}" 
                  onclick="window.productStore.toggleFavorite(${product.id})"
                  title="Add to favorites">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isFavorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <button class="product-action-btn" 
                  onclick="window.productStore.openQuickView(${product.id})"
                  title="Quick view">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>

        <div class="product-image" onclick="window.productStore.openQuickView(${product.id})">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>

        <div class="product-content">
          <div class="product-header">
            <div>
              <h3 class="product-title">${product.name}</h3>
              <div class="product-category">${product.category}</div>
            </div>
          </div>

          <p class="product-description">${product.description}</p>

          <div class="product-rating">
            <div class="product-stars">
              ${this.generateStars(product.rating)}
            </div>
            <span class="product-rating-text">${product.rating} (${product.reviewCount})</span>
          </div>

          <div class="product-footer">
            <div class="product-price">
              <div class="price-current">$${product.price.toFixed(2)}</div>
              ${product.originalPrice ? `<div class="price-original">$${product.originalPrice.toFixed(2)}</div>` : ''}
            </div>
            
            <button class="add-to-cart-btn ${isInCart ? 'added' : ''}" 
                    onclick="window.productStore.toggleCart(${product.id})"
                    ${!product.inStock ? 'disabled' : ''}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${isInCart ? 
                  '<path d="M9 11l3 3L22 4"/>' : 
                  '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>'
                }
              </svg>
              ${!product.inStock ? 'Out of Stock' : isInCart ? 'Added' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let stars = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars += '<span class="star filled">★</span>';
    }
    
    // Half star
    if (hasHalfStar) {
      stars += '<span class="star filled">★</span>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      stars += '<span class="star">★</span>';
    }
    
    return stars;
  }

  setupProductEventListeners() {
    // Product cards click for quick view
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.product-actions') && !e.target.closest('.add-to-cart-btn')) {
          const productId = parseInt(card.dataset.productId);
          this.openQuickView(productId);
        }
      });
    });
  }

  // View Management
  switchView(view) {
    this.currentView = view;
    
    // Update buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    // Update grid class
    const grid = document.getElementById('productsGrid');
    grid.classList.toggle('list-view', view === 'list');

    // Save preference
    localStorage.setItem('elitestore_view', view);
  }

  // Filter Management
  populateCategoryFilter() {
    const categories = [...new Set(this.products.map(p => p.category))].sort();
    const options = document.getElementById('categoryOptions');
    
    // Clear existing options except "All Categories"
    const allOption = options.querySelector('[data-value="all"]');
    options.innerHTML = '';
    options.appendChild(allOption);
    
    // Update all count
    allOption.querySelector('.option-count').textContent = this.products.length;
    
    // Add category options
    categories.forEach(category => {
      const count = this.products.filter(p => p.category === category).length;
      const option = document.createElement('div');
      option.className = 'select-option';
      option.dataset.value = category;
      option.innerHTML = `
        <span class="option-text">${category}</span>
        <span class="option-count">${count}</span>
      `;
      option.addEventListener('click', () => this.setCategoryFilter(category));
      options.appendChild(option);
    });
    
    // Update quick filter counts
    this.updateQuickFilterCounts();
  }

  setCategoryFilter(category) {
    this.filters.category = category;
    
    // Update select trigger text
    const trigger = document.querySelector('#categorySelect .select-value');
    trigger.textContent = category === 'all' ? 'All Categories' : category;
    
    // Update active option
    document.querySelectorAll('#categoryOptions .select-option').forEach(option => {
      option.classList.toggle('active', option.dataset.value === category);
    });
    
    // Close dropdown
    document.getElementById('categorySelect').classList.remove('active');
    
    this.updateActiveFilters();
    this.applyFilters();
  }

  setQuickFilter(filter) {
    // Update active quick chip
    document.querySelectorAll('.quick-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === filter);
    });

    switch (filter) {
      case 'all':
        this.resetAllFilters();
        break;
      case 'featured':
        this.currentSort = 'featured';
        this.filters.category = 'all';
        break;
      case 'new':
        this.filters.category = 'all';
        // Filter for new products
        break;
      case 'sale':
        this.filters.category = 'all';
        // Filter for products on sale
        break;
      case 'high-rated':
        this.filters.minRating = 4.5;
        break;
    }
    
    this.updateActiveFilters();
    this.applyFilters();
  }

  setRatingFilter(rating) {
    this.filters.minRating = rating;
    
    // Update active radio button
    document.querySelectorAll('input[name="rating"]').forEach(radio => {
      radio.checked = parseFloat(radio.value) === rating;
      radio.closest('.rating-option').classList.toggle('active', radio.checked);
    });
    
    this.updateActiveFilters();
    this.applyFilters();
  }

  setSortOption(sort) {
    this.currentSort = sort;
    
    // Update active radio button
    document.querySelectorAll('input[name="sort"]').forEach(radio => {
      radio.closest('.sort-option').classList.toggle('active', radio.checked);
    });
    
    this.applySorting();
    this.renderProducts();
  }

  setPriceRange(min, max) {
    this.filters.minPrice = min;
    this.filters.maxPrice = max;
    
    // Update inputs
    document.getElementById('minPriceInput').value = min;
    document.getElementById('maxPriceInput').value = max;
    
    // Update sliders
    document.getElementById('minRange').value = min;
    document.getElementById('maxRange').value = max;
    
    // Update preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
      const btnMin = parseFloat(btn.dataset.min);
      const btnMax = parseFloat(btn.dataset.max);
      btn.classList.toggle('active', btnMin === min && btnMax === max);
    });
    
    this.updateSliderRange();
    this.updateActiveFilters();
    this.applyFilters();
  }

  toggleCustomSelect(selectId) {
    const select = document.getElementById(selectId);
    const isActive = select.classList.contains('active');
    
    // Close all selects
    document.querySelectorAll('.custom-select').forEach(s => s.classList.remove('active'));
    
    // Toggle current select
    if (!isActive) {
      select.classList.add('active');
    }
  }

  filterCategoryOptions(searchTerm) {
    const options = document.querySelectorAll('#categoryOptions .select-option');
    const term = searchTerm.toLowerCase();
    
    options.forEach(option => {
      const text = option.querySelector('.option-text').textContent.toLowerCase();
      option.style.display = text.includes(term) ? 'flex' : 'none';
    });
  }

  updateSliderRange() {
    const minRange = document.getElementById('minRange');
    const maxRange = document.getElementById('maxRange');
    const sliderRange = document.getElementById('sliderRange');
    
    const min = parseFloat(minRange.value);
    const max = parseFloat(maxRange.value);
    const minPercent = (min / 2000) * 100;
    const maxPercent = (max / 2000) * 100;
    
    sliderRange.style.left = minPercent + '%';
    sliderRange.style.width = (maxPercent - minPercent) + '%';
  }

  updatePriceSlider() {
    document.getElementById('minRange').value = this.filters.minPrice;
    document.getElementById('maxRange').value = this.filters.maxPrice;
    this.updateSliderRange();
  }

  updateQuickFilterCounts() {
    const allCount = document.getElementById('allCount');
    if (allCount) {
      allCount.textContent = this.products.length;
    }
  }

  updateActiveFilters() {
    const activeFiltersContainer = document.getElementById('activeFilters');
    const chips = [];
    
    // Category filter
    if (this.filters.category !== 'all') {
      chips.push({
        label: this.filters.category,
        type: 'category'
      });
    }
    
    // Price filter
    if (this.filters.minPrice > 0 || this.filters.maxPrice < 2000) {
      chips.push({
        label: `${this.filters.minPrice} - ${this.filters.maxPrice}`,
        type: 'price'
      });
    }
    
    // Rating filter
    if (this.filters.minRating > 0) {
      chips.push({
        label: `${this.filters.minRating}+ Stars`,
        type: 'rating'
      });
    }
    
    // Search filter
    if (this.filters.search) {
      chips.push({
        label: `"${this.filters.search}"`,
        type: 'search'
      });
    }
    
    // Render chips
    activeFiltersContainer.innerHTML = chips.map(chip => `
      <div class="filter-chip">
        <span>${chip.label}</span>
        <button class="remove-chip" onclick="window.productStore.removeFilter('${chip.type}')">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    `).join('');
  }

  removeFilter(type) {
    switch (type) {
      case 'category':
        this.setCategoryFilter('all');
        break;
      case 'price':
        this.setPriceRange(0, 2000);
        break;
      case 'rating':
        this.setRatingFilter(0);
        break;
      case 'search':
        document.getElementById('searchInput').value = '';
        this.filters.search = '';
        this.applyFilters();
        break;
    }
  }

  resetAllFilters() {
    // Reset filter values
    this.filters = {
      category: 'all',
      minPrice: 0,
      maxPrice: 2000,
      minRating: 0,
      search: ''
    };
    
    this.currentSort = 'featured';
    
    // Reset UI elements
    document.getElementById('searchInput').value = '';
    document.getElementById('minPriceInput').value = '';
    document.getElementById('maxPriceInput').value = '';
    document.getElementById('minRange').value = 0;
    document.getElementById('maxRange').value = 2000;
    
    // Reset category filter
    this.setCategoryFilter('all');
    
    // Reset rating filter
    this.setRatingFilter(0);
    
    // Reset sort filter
    document.querySelector('input[name="sort"][value="featured"]').checked = true;
    document.querySelectorAll('.sort-option').forEach(option => {
      option.classList.toggle('active', option.querySelector('input').value === 'featured');
    });
    
    // Reset quick filters
    document.querySelectorAll('.quick-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === 'all');
    });
    
    // Reset preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    
    this.updateSliderRange();
    this.updateActiveFilters();
    this.showNotification('All filters have been reset', 'success');
  }

  // Cart Management
  addToCart(productId, quantity = 1) {
    const product = this.products.find(p => p.id === productId);
    if (!product || !product.inStock) return;

    const existingItem = this.cart.find(item => item.id === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cart.push({
        id: productId,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity
      });
    }

    this.saveCart();
    this.updateCartUI();
    this.renderProducts(); // Update button states
    
    this.showNotification(`${product.name} added to cart!`, 'success');
    
    // Animate cart button
    const cartBtn = document.getElementById('cartBtn');
    cartBtn.style.animation = 'cartBounce 0.3s var(--bounce)';
    setTimeout(() => cartBtn.style.animation = '', 300);
  }

  removeFromCart(productId) {
    const itemIndex = this.cart.findIndex(item => item.id === productId);
    if (itemIndex === -1) return;

    const item = this.cart[itemIndex];
    this.cart.splice(itemIndex, 1);
    
    this.saveCart();
    this.updateCartUI();
    this.renderProducts(); // Update button states
    this.renderCart();
    
    this.showNotification(`${item.name} removed from cart`, 'warning');
  }

  updateCartQuantity(productId, quantity) {
    const item = this.cart.find(item => item.id === productId);
    if (!item) return;

    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    item.quantity = quantity;
    this.saveCart();
    this.updateCartUI();
    this.renderCart();
  }

  toggleCartItem(productId) {
    const isInCart = this.cart.some(item => item.id === productId);
    
    if (isInCart) {
      this.removeFromCart(productId);
    } else {
      this.addToCart(productId);
    }
  }

  addAllToCart() {
    if (this.filteredProducts.length === 0) return;
    
    let addedCount = 0;
    this.filteredProducts.forEach(product => {
      if (product.inStock && !this.cart.some(item => item.id === product.id)) {
        this.addToCart(product.id);
        addedCount++;
      }
    });
    
    if (addedCount > 0) {
      this.showNotification(`${addedCount} products added to cart!`, 'success');
    } else {
      this.showNotification('All available products are already in your cart', 'info');
    }
  }

  toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    sidebar.classList.toggle('active');
    
    if (sidebar.classList.contains('active')) {
      this.renderCart();
    }
  }

  closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
  }

  renderCart() {
    const cartContent = document.getElementById('cartContent');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.querySelector('.checkout-btn');

    if (this.cart.length === 0) {
      cartContent.innerHTML = `
        <div class="cart-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <p>Your cart is empty</p>
        </div>
      `;
      cartTotal.textContent = '$0.00';
      checkoutBtn.disabled = true;
      return;
    }

    const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    cartContent.innerHTML = this.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-image">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
        <div class="cart-item-actions">
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="window.productStore.updateCartQuantity(${item.id}, ${item.quantity - 1})">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" onclick="window.productStore.updateCartQuantity(${item.id}, ${item.quantity + 1})">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `).join('');

    cartTotal.textContent = `$${total.toFixed(2)}`;
    checkoutBtn.disabled = false;
  }

  updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
  }

  saveCart() {
    localStorage.setItem('elitestore_cart', JSON.stringify(this.cart));
  }

  // Favorites Management
  toggleFavorite(productId) {
    const index = this.favorites.indexOf(productId);
    
    if (index === -1) {
      this.favorites.push(productId);
      this.showNotification('Added to favorites!', 'success');
    } else {
      this.favorites.splice(index, 1);
      this.showNotification('Removed from favorites', 'warning');
    }
    
    localStorage.setItem('elitestore_favorites', JSON.stringify(this.favorites));
    this.renderProducts(); // Update heart icons
  }

  // Modal Management
  openQuickView(productId) {
    const product = this.products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('quickViewModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    modalTitle.textContent = product.name;
    
    modalBody.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
        <div>
          <img src="${product.image}" alt="${product.name}" style="width: 100%; border-radius: 12px;">
        </div>
        <div>
          <div style="margin-bottom: 1rem;">
            <div style="color: var(--text-muted); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">${product.category}</div>
            <h2 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem;">${product.name}</h2>
            <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 1.5rem;">${product.description}</p>
          </div>
          
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
            <div class="product-stars">${this.generateStars(product.rating)}</div>
            <span style="color: var(--text-muted);">${product.rating} (${product.reviewCount} reviews)</span>
          </div>
          
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem;">
            <div style="font-size: 2rem; font-weight: 800; background: var(--gradient-primary); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
              $${product.price.toFixed(2)}
            </div>
            ${product.originalPrice ? `<div style="color: var(--text-muted); text-decoration: line-through;">$${product.originalPrice.toFixed(2)}</div>` : ''}
            ${product.discount ? `<div style="background: var(--gradient-tertiary); color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700;">-${product.discount}%</div>` : ''}
          </div>
          
          <div style="display: flex; gap: 1rem;">
            <button class="btn btn-primary" onclick="window.productStore.addToCart(${product.id}); window.productStore.closeModal();" ${!product.inStock ? 'disabled' : ''}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              ${!product.inStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button class="btn btn-secondary" onclick="window.productStore.toggleFavorite(${product.id})">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${this.favorites.includes(product.id) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              ${this.favorites.includes(product.id) ? 'Remove from Favorites' : 'Add to Favorites'}
            </button>
          </div>
          
          <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border-primary);">
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              ${product.tags.map(tag => `<span style="background: var(--glass-secondary); border: 1px solid var(--border-primary); padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; color: var(--text-muted);">${tag}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');
  }

  closeModal() {
    document.getElementById('quickViewModal').classList.remove('active');
  }

  // Statistics
  updateStats() {
    const totalProducts = this.products.length;
    const totalCategories = new Set(this.products.map(p => p.category)).size;
    const avgRating = (this.products.reduce((sum, p) => sum + p.rating, 0) / totalProducts).toFixed(1);

    this.animateNumber('totalProducts', totalProducts);
    this.animateNumber('totalCategories', totalCategories);
    this.animateNumber('avgRating', avgRating, true);
  }

  updateProductsCount() {
    const count = this.filteredProducts.length;
    const total = this.products.length;
    const countElement = document.getElementById('productsCount');
    
    if (count === total) {
      countElement.textContent = `${count} products`;
    } else {
      countElement.textContent = `${count} of ${total} products`;
    }
  }

  animateNumber(elementId, target, isDecimal = false) {
    const element = document.getElementById(elementId);
    const start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = isDecimal ? target : Math.floor(target);
        clearInterval(timer);
      } else {
        element.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
      }
    }, 16);
  }

  // Scroll Handling
  handleScroll() {
    const scrolled = window.pageYOffset;
    const header = document.querySelector('.header');
    const backToTop = document.getElementById('backToTop');

    // Header scroll effect
    header.classList.toggle('scrolled', scrolled > 100);

    // Back to top button
    backToTop.classList.toggle('visible', scrolled > 500);

    // Parallax effect for background
    const particles = document.querySelectorAll('.particle');
    particles.forEach((particle, index) => {
      const speed = (index + 1) * 0.1;
      particle.style.transform = `translateY(${scrolled * speed}px)`;
    });
  }

  // Animations
  startAnimations() {
    // Stagger animation for initial elements
    document.querySelectorAll('.stat').forEach((stat, index) => {
      stat.style.animationDelay = `${index * 0.2}s`;
    });

    // Setup sort menu options
    document.querySelectorAll('#sortMenu .sort-option').forEach(option => {
      option.addEventListener('click', (e) => {
        this.setSortFilter(e.target.dataset.sort);
      });
    });
  }

  // Notification System
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-icon">
        ${this.getNotificationIcon(type)}
      </div>
      <span>${message}</span>
    `;

    document.getElementById('notifications').appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOutRight 0.3s ease forwards';
      setTimeout(() => notification.remove(), 300);
    }, 4000);
  }

  getNotificationIcon(type) {
    const icons = {
      success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/></svg>',
      error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
    };
    return icons[type] || icons.info;
  }

  // Utility Functions
  debounce(func, wait) {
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

  throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      if (!timeout) {
        func(...args);
        timeout = setTimeout(() => {
          timeout = null;
        }, wait);
      }
    };
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Initialize slider range on load
  initializePriceSlider() {
    this.updateSliderRange();
    this.updateActiveFilters();
  }

  // Enhanced toggle cart method
  toggleCart(productId) {
    if (productId) {
      this.toggleCartItem(productId);
    } else {
      const sidebar = document.getElementById('cartSidebar');
      sidebar.classList.toggle('active');
      
      if (sidebar.classList.contains('active')) {
        this.renderCart();
      }
    }
  }
}

// Additional CSS animations
const additionalStyles = `
  @keyframes slideOutRight {
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
  
  .animate-in {
    animation: productSlideIn 0.6s ease forwards;
  }
`;

// Add additional styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.productStore = new ProductStore();
  
  // Load saved preferences
  const savedView = localStorage.getItem('elitestore_view');
  if (savedView) {
    window.productStore.switchView(savedView);
  }
});