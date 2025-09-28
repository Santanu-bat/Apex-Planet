// Advanced Interactive Features for TechStore
// New cutting-edge features to enhance user experience

// 1. Advanced Product Configurator
class ProductConfigurator {
    constructor() {
        this.configurations = new Map();
        this.currentProduct = null;
    }

    openConfigurator(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        this.currentProduct = product;
        const modal = this.createConfiguratorModal(product);
        document.body.appendChild(modal);
        
        setTimeout(() => modal.classList.add('active'), 10);
    }

    createConfiguratorModal(product) {
        const modal = document.createElement('div');
        modal.className = 'modal configurator-modal';
        modal.innerHTML = `
            <div class="modal-content configurator-content">
                <div class="modal-header">
                    <h3><i class="fas fa-cogs"></i> Configure ${product.name}</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="configurator-grid">
                        <div class="product-preview">
                            <img id="config-preview" src="${product.image}" alt="${product.name}">
                            <div class="preview-overlay">
                                <div class="config-price" id="config-price">$${product.price}</div>
                            </div>
                        </div>
                        <div class="configuration-options">
                            ${this.generateConfigOptions(product)}
                        </div>
                    </div>
                    <div class="configurator-actions">
                        <button class="btn btn-outline" onclick="productConfigurator.resetConfiguration()">
                            <i class="fas fa-undo"></i> Reset
                        </button>
                        <button class="btn btn-primary" onclick="productConfigurator.addConfiguredToCart()">
                            <i class="fas fa-shopping-cart"></i> Add to Cart - $<span id="final-price">${product.price}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        return modal;
    }

    generateConfigOptions(product) {
        const options = {
            smartphones: [
                { name: 'Storage', options: ['128GB (+$0)', '256GB (+$100)', '512GB (+$200)', '1TB (+$400)'] },
                { name: 'Color', options: ['Space Gray', 'Silver', 'Gold', 'Deep Purple', 'Blue'] },
                { name: 'Memory', options: ['8GB (+$0)', '12GB (+$150)', '16GB (+$300)'] },
                { name: 'Warranty', options: ['1 Year (+$0)', '2 Years (+$99)', '3 Years (+$199)'] }
            ],
            laptops: [
                { name: 'Processor', options: ['Intel i5 (+$0)', 'Intel i7 (+$200)', 'Intel i9 (+$500)', 'AMD Ryzen 7 (+$150)'] },
                { name: 'RAM', options: ['8GB (+$0)', '16GB (+$200)', '32GB (+$600)', '64GB (+$1200)'] },
                { name: 'Storage', options: ['256GB SSD (+$0)', '512GB SSD (+$150)', '1TB SSD (+$300)', '2TB SSD (+$700)'] },
                { name: 'Graphics', options: ['Integrated (+$0)', 'GTX 1650 (+$300)', 'RTX 3060 (+$600)', 'RTX 4070 (+$1000)'] }
            ],
            accessories: [
                { name: 'Color', options: ['Black', 'White', 'Silver', 'Rose Gold', 'Blue'] },
                { name: 'Size', options: ['Small (+$0)', 'Medium (+$50)', 'Large (+$100)'] },
                { name: 'Material', options: ['Standard (+$0)', 'Premium (+$75)', 'Luxury (+$150)'] },
                { name: 'Warranty', options: ['1 Year (+$0)', '2 Years (+$49)', '3 Years (+$99)'] }
            ]
        };

        const categoryOptions = options[product.category] || options.accessories;
        
        return categoryOptions.map(option => `
            <div class="config-section">
                <h4>${option.name}</h4>
                <div class="config-options">
                    ${option.options.map((opt, index) => `
                        <label class="config-option">
                            <input type="radio" name="${option.name.toLowerCase()}" value="${opt}" ${index === 0 ? 'checked' : ''} 
                                   onchange="productConfigurator.updateConfiguration('${option.name}', '${opt}')">
                            <span class="option-label">${opt}</span>
                        </label>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    updateConfiguration(optionName, value) {
        if (!this.configurations.has(this.currentProduct.id)) {
            this.configurations.set(this.currentProduct.id, {});
        }
        
        const config = this.configurations.get(this.currentProduct.id);
        config[optionName] = value;
        
        this.updatePrice();
        this.updatePreview();
    }

    updatePrice() {
        const config = this.configurations.get(this.currentProduct.id) || {};
        let totalPrice = this.currentProduct.price;
        
        Object.values(config).forEach(value => {
            const priceMatch = value.match(/\+\$(\d+)/);
            if (priceMatch) {
                totalPrice += parseInt(priceMatch[1]);
            }
        });
        
        document.getElementById('config-price').textContent = `$${totalPrice}`;
        document.getElementById('final-price').textContent = totalPrice;
    }

    updatePreview() {
        // Simulate preview update with different images based on configuration
        const preview = document.getElementById('config-preview');
        if (preview) {
            preview.style.filter = 'brightness(1.1) saturate(1.2)';
            setTimeout(() => {
                preview.style.filter = 'none';
            }, 300);
        }
    }

    resetConfiguration() {
        if (this.currentProduct) {
            this.configurations.delete(this.currentProduct.id);
            
            // Reset all radio buttons to first option
            document.querySelectorAll('.config-option input[type="radio"]').forEach((radio, index) => {
                const isFirstInGroup = !document.querySelector(`input[name="${radio.name}"]:checked`);
                radio.checked = isFirstInGroup;
            });
            
            this.updatePrice();
            this.updatePreview();
        }
    }

    addConfiguredToCart() {
        if (!this.currentProduct) return;
        
        const config = this.configurations.get(this.currentProduct.id) || {};
        const configuredProduct = {
            ...this.currentProduct,
            configuration: config,
            configuredPrice: parseInt(document.getElementById('final-price').textContent)
        };
        
        // Add to cart with configuration
        const existingItem = cart.find(item => 
            item.id === configuredProduct.id && 
            JSON.stringify(item.configuration) === JSON.stringify(config)
        );
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...configuredProduct, quantity: 1 });
        }
        
        updateCartUI();
        saveCartToStorage();
        showNotification(`Configured ${configuredProduct.name} added to cart!`, 'success');
        
        document.querySelector('.configurator-modal').remove();
    }
}

// 2. Interactive Product Comparison Tool
class ProductComparison {
    constructor() {
        this.compareList = JSON.parse(localStorage.getItem('compareList') || '[]');
        this.maxCompare = 4;
    }

    addToCompare(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        if (this.compareList.length >= this.maxCompare) {
            showNotification(`You can compare up to ${this.maxCompare} products only`, 'info');
            return;
        }

        if (this.compareList.some(item => item.id === productId)) {
            showNotification('Product already in comparison', 'info');
            return;
        }

        this.compareList.push(product);
        this.saveCompareList();
        this.updateCompareUI();
        showNotification(`${product.name} added to comparison`, 'success');
    }

    removeFromCompare(productId) {
        this.compareList = this.compareList.filter(item => item.id !== productId);
        this.saveCompareList();
        this.updateCompareUI();
    }

    openComparisonModal() {
        if (this.compareList.length < 2) {
            showNotification('Add at least 2 products to compare', 'info');
            return;
        }

        const modal = this.createComparisonModal();
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    }

    createComparisonModal() {
        const modal = document.createElement('div');
        modal.className = 'modal comparison-modal';
        modal.innerHTML = `
            <div class="modal-content comparison-content">
                <div class="modal-header">
                    <h3><i class="fas fa-balance-scale"></i> Product Comparison</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="comparison-table">
                        ${this.generateComparisonTable()}
                    </div>
                </div>
            </div>
        `;
        return modal;
    }

    generateComparisonTable() {
        const features = ['Image', 'Name', 'Price', 'Category', 'Rating', 'Reviews', 'Description'];
        
        return `
            <table class="compare-table">
                <thead>
                    <tr>
                        <th>Features</th>
                        ${this.compareList.map(product => `
                            <th class="product-column">
                                <button class="remove-compare" onclick="productComparison.removeFromCompare(${product.id})">
                                    <i class="fas fa-times"></i>
                                </button>
                            </th>
                        `).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${features.map(feature => `
                        <tr>
                            <td class="feature-name">${feature}</td>
                            ${this.compareList.map(product => `
                                <td class="product-data">
                                    ${this.getFeatureValue(product, feature)}
                                </td>
                            `).join('')}
                        </tr>
                    `).join('')}
                    <tr class="action-row">
                        <td class="feature-name">Actions</td>
                        ${this.compareList.map(product => `
                            <td class="product-data">
                                <button class="btn btn-sm btn-primary" onclick="addToCart(${product.id})">
                                    Add to Cart
                                </button>
                            </td>
                        `).join('')}
                    </tr>
                </tbody>
            </table>
        `;
    }

    getFeatureValue(product, feature) {
        switch (feature) {
            case 'Image':
                return `<img src="${product.image}" alt="${product.name}" class="compare-image">`;
            case 'Name':
                return product.name;
            case 'Price':
                return `<span class="price-highlight">$${product.price}</span>`;
            case 'Category':
                return product.category;
            case 'Rating':
                return `<div class="rating-stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))} ${product.rating}</div>`;
            case 'Reviews':
                return `${product.reviews} reviews`;
            case 'Description':
                return product.description;
            default:
                return '-';
        }
    }

    updateCompareUI() {
        // Update compare button in navbar
        let compareBtn = document.getElementById('compare-btn');
        if (!compareBtn) {
            compareBtn = document.createElement('button');
            compareBtn.id = 'compare-btn';
            compareBtn.className = 'compare-btn';
            compareBtn.innerHTML = `
                <i class="fas fa-balance-scale"></i>
                <span class="compare-count">0</span>
            `;
            compareBtn.onclick = () => this.openComparisonModal();
            document.querySelector('.nav-actions').insertBefore(compareBtn, document.getElementById('cart-btn'));
        }

        const countElement = compareBtn.querySelector('.compare-count');
        countElement.textContent = this.compareList.length;
        countElement.style.display = this.compareList.length > 0 ? 'block' : 'none';
    }

    saveCompareList() {
        localStorage.setItem('compareList', JSON.stringify(this.compareList));
    }
}

// 3. Advanced Search with Filters and Sorting
class AdvancedSearch {
    constructor() {
        this.filters = {
            priceRange: { min: 0, max: 5000 },
            categories: [],
            brands: [],
            ratings: 0,
            inStock: false
        };
        this.sortBy = 'relevance';
        this.searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    }

    initializeAdvancedSearch() {
        this.createAdvancedSearchUI();
        this.setupSearchEventListeners();
    }

    createAdvancedSearchUI() {
        const searchContainer = document.querySelector('.product-search-container');
        if (!searchContainer) return;

        const advancedSearchHTML = `
            <div class="advanced-search-panel" id="advanced-search-panel">
                <div class="search-filters">
                    <div class="filter-group">
                        <h4>Price Range</h4>
                        <div class="price-range-slider">
                            <input type="range" id="price-min" min="0" max="5000" value="0" step="50">
                            <input type="range" id="price-max" min="0" max="5000" value="5000" step="50">
                            <div class="price-display">
                                $<span id="price-min-display">0</span> - $<span id="price-max-display">5000</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="filter-group">
                        <h4>Categories</h4>
                        <div class="checkbox-group">
                            <label><input type="checkbox" value="smartphones"> Smartphones</label>
                            <label><input type="checkbox" value="laptops"> Laptops</label>
                            <label><input type="checkbox" value="accessories"> Accessories</label>
                        </div>
                    </div>
                    
                    <div class="filter-group">
                        <h4>Minimum Rating</h4>
                        <div class="rating-filter">
                            ${[5,4,3,2,1].map(rating => `
                                <label class="rating-option">
                                    <input type="radio" name="rating-filter" value="${rating}">
                                    <span class="rating-stars">${'★'.repeat(rating)}${'☆'.repeat(5-rating)} & up</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="filter-group">
                        <h4>Sort By</h4>
                        <select id="sort-select">
                            <option value="relevance">Relevance</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="rating">Customer Rating</option>
                            <option value="newest">Newest First</option>
                            <option value="popular">Most Popular</option>
                        </select>
                    </div>
                </div>
                
                <div class="search-actions">
                    <button class="btn btn-outline" onclick="advancedSearch.clearFilters()">
                        Clear Filters
                    </button>
                    <button class="btn btn-primary" onclick="advancedSearch.applyFilters()">
                        Apply Filters
                    </button>
                </div>
            </div>
            
            <button class="advanced-search-toggle" id="advanced-search-toggle">
                <i class="fas fa-sliders-h"></i> Advanced Search
            </button>
        `;

        searchContainer.insertAdjacentHTML('afterend', advancedSearchHTML);
    }

    setupSearchEventListeners() {
        const toggle = document.getElementById('advanced-search-toggle');
        const panel = document.getElementById('advanced-search-panel');
        
        if (toggle && panel) {
            toggle.addEventListener('click', () => {
                panel.classList.toggle('active');
                toggle.classList.toggle('active');
            });
        }

        // Price range sliders
        const priceMin = document.getElementById('price-min');
        const priceMax = document.getElementById('price-max');
        
        if (priceMin && priceMax) {
            [priceMin, priceMax].forEach(slider => {
                slider.addEventListener('input', () => {
                    this.updatePriceDisplay();
                });
            });
        }

        // Auto-apply filters on change
        document.addEventListener('change', (e) => {
            if (e.target.closest('.advanced-search-panel')) {
                this.applyFilters();
            }
        });
    }

    updatePriceDisplay() {
        const minVal = document.getElementById('price-min').value;
        const maxVal = document.getElementById('price-max').value;
        
        document.getElementById('price-min-display').textContent = minVal;
        document.getElementById('price-max-display').textContent = maxVal;
        
        this.filters.priceRange = { min: parseInt(minVal), max: parseInt(maxVal) };
    }

    applyFilters() {
        // Collect filter values
        this.collectFilterValues();
        
        // Filter products
        let filteredProducts = this.filterProducts();
        
        // Sort products
        filteredProducts = this.sortProducts(filteredProducts);
        
        // Display results
        this.displayFilteredResults(filteredProducts);
    }

    collectFilterValues() {
        // Price range
        this.filters.priceRange.min = parseInt(document.getElementById('price-min').value);
        this.filters.priceRange.max = parseInt(document.getElementById('price-max').value);
        
        // Categories
        this.filters.categories = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => cb.value);
        
        // Rating
        const ratingFilter = document.querySelector('input[name="rating-filter"]:checked');
        this.filters.ratings = ratingFilter ? parseInt(ratingFilter.value) : 0;
        
        // Sort
        this.sortBy = document.getElementById('sort-select').value;
    }

    filterProducts() {
        return products.filter(product => {
            // Price filter
            if (product.price < this.filters.priceRange.min || product.price > this.filters.priceRange.max) {
                return false;
            }
            
            // Category filter
            if (this.filters.categories.length > 0 && !this.filters.categories.includes(product.category)) {
                return false;
            }
            
            // Rating filter
            if (product.rating < this.filters.ratings) {
                return false;
            }
            
            return true;
        });
    }

    sortProducts(products) {
        switch (this.sortBy) {
            case 'price-low':
                return products.sort((a, b) => a.price - b.price);
            case 'price-high':
                return products.sort((a, b) => b.price - a.price);
            case 'rating':
                return products.sort((a, b) => b.rating - a.rating);
            case 'popular':
                return products.sort((a, b) => b.reviews - a.reviews);
            case 'newest':
                return products.sort((a, b) => b.id - a.id);
            default:
                return products;
        }
    }

    displayFilteredResults(filteredProducts) {
        const grid = document.getElementById('products-grid');
        if (!grid) return;

        if (filteredProducts.length === 0) {
            grid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search terms</p>
                    <button class="btn btn-outline" onclick="advancedSearch.clearFilters()">
                        Clear All Filters
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = '';
        filteredProducts.forEach((product, index) => {
            const productCard = createProductCard(product);
            productCard.style.animationDelay = `${index * 0.1}s`;
            grid.appendChild(productCard);
        });

        // Show results count
        this.showResultsCount(filteredProducts.length);
    }

    showResultsCount(count) {
        let resultsInfo = document.getElementById('results-info');
        if (!resultsInfo) {
            resultsInfo = document.createElement('div');
            resultsInfo.id = 'results-info';
            resultsInfo.className = 'results-info';
            document.querySelector('.products-grid').parentNode.insertBefore(resultsInfo, document.querySelector('.products-grid'));
        }
        
        resultsInfo.innerHTML = `
            <div class="results-count">
                <i class="fas fa-check-circle"></i>
                Showing ${count} product${count !== 1 ? 's' : ''}
            </div>
        `;
    }

    clearFilters() {
        // Reset all filter inputs
        document.getElementById('price-min').value = 0;
        document.getElementById('price-max').value = 5000;
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
        document.querySelectorAll('input[name="rating-filter"]').forEach(radio => radio.checked = false);
        document.getElementById('sort-select').value = 'relevance';
        
        this.updatePriceDisplay();
        this.applyFilters();
    }
}

// 4. Interactive Product Tours and Tutorials
class ProductTour {
    constructor() {
        this.currentStep = 0;
        this.tours = {
            'first-visit': [
                { element: '.nav-logo', title: 'Welcome to TechStore!', content: 'Your one-stop shop for premium electronics.' },
                { element: '#product-search', title: 'Smart Search', content: 'Search for products using text or voice commands.' },
                { element: '.product-filters', title: 'Filter Products', content: 'Filter products by category to find what you need.' },
                { element: '#cart-btn', title: 'Shopping Cart', content: 'Add items to your cart and checkout securely.' },
                { element: '#chat-btn', title: 'AI Assistant', content: 'Get help from our AI chatbot anytime!' }
            ],
            'shopping-guide': [
                { element: '.product-card', title: 'Product Cards', content: 'Hover over products to see quick actions.' },
                { element: '.add-to-cart', title: 'Add to Cart', content: 'Click to add items to your shopping cart.' },
                { element: '.action-btn', title: 'Quick Actions', content: 'Wishlist, quick view, and AR preview options.' },
                { element: '#compare-btn', title: 'Compare Products', content: 'Compare up to 4 products side by side.' }
            ]
        };
    }

    startTour(tourType = 'first-visit') {
        if (!this.tours[tourType]) return;
        
        this.currentTour = this.tours[tourType];
        this.currentStep = 0;
        this.showTourStep();
    }

    showTourStep() {
        if (this.currentStep >= this.currentTour.length) {
            this.endTour();
            return;
        }

        const step = this.currentTour[this.currentStep];
        const element = document.querySelector(step.element);
        
        if (!element) {
            this.nextStep();
            return;
        }

        this.createTourTooltip(element, step);
        this.highlightElement(element);
    }

    createTourTooltip(element, step) {
        // Remove existing tooltip
        const existingTooltip = document.querySelector('.tour-tooltip');
        if (existingTooltip) existingTooltip.remove();

        const tooltip = document.createElement('div');
        tooltip.className = 'tour-tooltip';
        tooltip.innerHTML = `
            <div class="tour-content">
                <h4>${step.title}</h4>
                <p>${step.content}</p>
                <div class="tour-progress">
                    Step ${this.currentStep + 1} of ${this.currentTour.length}
                </div>
            </div>
            <div class="tour-actions">
                <button class="btn btn-sm btn-outline" onclick="productTour.skipTour()">Skip</button>
                <button class="btn btn-sm btn-primary" onclick="productTour.nextStep()">
                    ${this.currentStep === this.currentTour.length - 1 ? 'Finish' : 'Next'}
                </button>
            </div>
            <div class="tour-arrow"></div>
        `;

        document.body.appendChild(tooltip);
        this.positionTooltip(tooltip, element);
    }

    positionTooltip(tooltip, element) {
        const rect = element.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        let top = rect.bottom + 10;
        let left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
        
        // Adjust if tooltip goes off screen
        if (left < 10) left = 10;
        if (left + tooltipRect.width > window.innerWidth - 10) {
            left = window.innerWidth - tooltipRect.width - 10;
        }
        
        if (top + tooltipRect.height > window.innerHeight - 10) {
            top = rect.top - tooltipRect.height - 10;
            tooltip.classList.add('tooltip-above');
        }
        
        tooltip.style.top = `${top}px`;
        tooltip.style.left = `${left}px`;
    }

    highlightElement(element) {
        // Remove existing highlights
        document.querySelectorAll('.tour-highlight').forEach(el => {
            el.classList.remove('tour-highlight');
        });
        
        element.classList.add('tour-highlight');
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    nextStep() {
        this.currentStep++;
        this.showTourStep();
    }

    skipTour() {
        this.endTour();
    }

    endTour() {
        // Remove tooltip and highlights
        const tooltip = document.querySelector('.tour-tooltip');
        if (tooltip) tooltip.remove();
        
        document.querySelectorAll('.tour-highlight').forEach(el => {
            el.classList.remove('tour-highlight');
        });
        
        showNotification('Tour completed! Enjoy shopping at TechStore!', 'success');
        localStorage.setItem('tourCompleted', 'true');
    }
}

// 5. Real-time Inventory and Price Tracking
class InventoryTracker {
    constructor() {
        this.inventory = new Map();
        this.priceHistory = new Map();
        this.subscribers = new Map();
        this.initializeInventory();
    }

    initializeInventory() {
        products.forEach(product => {
            this.inventory.set(product.id, {
                stock: Math.floor(Math.random() * 50) + 10,
                reserved: 0,
                lastUpdated: Date.now()
            });
            
            this.priceHistory.set(product.id, [{
                price: product.price,
                timestamp: Date.now() - (Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
            }]);
        });
        
        // Simulate real-time updates
        this.startRealTimeUpdates();
    }

    startRealTimeUpdates() {
        setInterval(() => {
            this.simulateInventoryChanges();
            this.simulatePriceChanges();
        }, 30000); // Update every 30 seconds
    }

    simulateInventoryChanges() {
        const productIds = Array.from(this.inventory.keys());
        const randomProduct = productIds[Math.floor(Math.random() * productIds.length)];
        const inventory = this.inventory.get(randomProduct);
        
        if (inventory && inventory.stock > 0) {
            const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
            inventory.stock = Math.max(0, inventory.stock + change);
            inventory.lastUpdated = Date.now();
            
            this.updateInventoryUI(randomProduct);
            this.notifySubscribers(randomProduct, 'inventory', inventory.stock);
        }
    }

    simulatePriceChanges() {
        if (Math.random() < 0.1) { // 10% chance of price change
            const productIds = Array.from(this.priceHistory.keys());
            const randomProduct = productIds[Math.floor(Math.random() * productIds.length)];
            const product = products.find(p => p.id === randomProduct);
            
            if (product) {
                const priceChange = (Math.random() - 0.5) * 0.1; // ±5% change
                const newPrice = Math.round(product.price * (1 + priceChange));
                
                this.priceHistory.get(randomProduct).push({
                    price: newPrice,
                    timestamp: Date.now()
                });
                
                product.price = newPrice;
                this.updatePriceUI(randomProduct, newPrice);
                this.notifySubscribers(randomProduct, 'price', newPrice);
            }
        }
    }

    subscribeToProduct(productId, callback) {
        if (!this.subscribers.has(productId)) {
            this.subscribers.set(productId, []);
        }
        this.subscribers.get(productId).push(callback);
    }

    notifySubscribers(productId, type, value) {
        const callbacks = this.subscribers.get(productId);
        if (callbacks) {
            callbacks.forEach(callback => callback(type, value));
        }
    }

    updateInventoryUI(productId) {
        const inventory = this.inventory.get(productId);
        const productCards = document.querySelectorAll(`[data-product-id="${productId}"]`);
        
        productCards.forEach(card => {
            let stockIndicator = card.querySelector('.stock-indicator');
            if (!stockIndicator) {
                stockIndicator = document.createElement('div');
                stockIndicator.className = 'stock-indicator';
                card.querySelector('.product-info').appendChild(stockIndicator);
            }
            
            if (inventory.stock <= 5) {
                stockIndicator.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Only ${inventory.stock} left!`;
                stockIndicator.className = 'stock-indicator low-stock';
            } else if (inventory.stock <= 10) {
                stockIndicator.innerHTML = `<i class="fas fa-info-circle"></i> ${inventory.stock} in stock`;
                stockIndicator.className = 'stock-indicator medium-stock';
            } else {
                stockIndicator.innerHTML = `<i class="fas fa-check-circle"></i> In stock`;
                stockIndicator.className = 'stock-indicator in-stock';
            }
        });
    }

    updatePriceUI(productId, newPrice) {
        const productCards = document.querySelectorAll(`[data-product-id="${productId}"]`);
        
        productCards.forEach(card => {
            const priceElement = card.querySelector('.current-price');
            if (priceElement) {
                const oldPrice = priceElement.textContent;
                priceElement.textContent = `$${newPrice}`;
                
                // Add price change animation
                priceElement.classList.add('price-changed');
                setTimeout(() => {
                    priceElement.classList.remove('price-changed');
                }, 2000);
                
                // Show price change notification
                const isIncrease = newPrice > parseInt(oldPrice.replace('$', ''));
                showNotification(
                    `Price ${isIncrease ? 'increased' : 'decreased'} for ${products.find(p => p.id === productId)?.name}`,
                    isIncrease ? 'info' : 'success'
                );
            }
        });
    }

    getStockLevel(productId) {
        const inventory = this.inventory.get(productId);
        return inventory ? inventory.stock : 0;
    }

    reserveStock(productId, quantity) {
        const inventory = this.inventory.get(productId);
        if (inventory && inventory.stock >= quantity) {
            inventory.stock -= quantity;
            inventory.reserved += quantity;
            this.updateInventoryUI(productId);
            return true;
        }
        return false;
    }
}

// Initialize all new features
const productConfigurator = new ProductConfigurator();
const productComparison = new ProductComparison();
const advancedSearch = new AdvancedSearch();
const productTour = new ProductTour();
const inventoryTracker = new InventoryTracker();

// Enhanced initialization
document.addEventListener('DOMContentLoaded', function() {
    // Initialize advanced features
    setTimeout(() => {
        advancedSearch.initializeAdvancedSearch();
        productComparison.updateCompareUI();
        
        // Show tour for first-time visitors
        if (!localStorage.getItem('tourCompleted')) {
            setTimeout(() => {
                productTour.startTour('first-visit');
            }, 2000);
        }
        
        // Add new buttons to product cards
        addAdvancedProductButtons();
        
    }, 1000);
});

function addAdvancedProductButtons() {
    setTimeout(() => {
        document.querySelectorAll('.product-card').forEach(card => {
            const productId = parseInt(card.dataset.productId || card.querySelector('.add-to-cart').getAttribute('onclick').match(/\d+/)[0]);
            card.dataset.productId = productId;
            
            // Add configure button
            const configBtn = document.createElement('button');
            configBtn.className = 'btn btn-sm btn-outline configure-btn';
            configBtn.innerHTML = '<i class="fas fa-cogs"></i> Configure';
            configBtn.onclick = () => productConfigurator.openConfigurator(productId);
            
            // Add compare button
            const compareBtn = document.createElement('button');
            compareBtn.className = 'btn btn-sm btn-outline compare-btn';
            compareBtn.innerHTML = '<i class="fas fa-balance-scale"></i> Compare';
            compareBtn.onclick = () => productComparison.addToCompare(productId);
            
            // Add buttons to product footer
            const footer = card.querySelector('.product-footer');
            if (footer) {
                const buttonGroup = document.createElement('div');
                buttonGroup.className = 'product-button-group';
                buttonGroup.appendChild(configBtn);
                buttonGroup.appendChild(compareBtn);
                footer.appendChild(buttonGroup);
            }
            
            // Initialize inventory tracking
            inventoryTracker.updateInventoryUI(productId);
        });
    }, 500);
}

// Export new functions for global access
window.productConfigurator = productConfigurator;
window.productComparison = productComparison;
window.advancedSearch = advancedSearch;
window.productTour = productTour;
window.inventoryTracker = inventoryTracker;

console.log('🎯 Advanced Interactive Features Loaded: Product Configurator, Comparison Tool, Advanced Search, Product Tours, and Real-time Inventory!');