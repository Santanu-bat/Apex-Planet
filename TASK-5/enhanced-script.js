// Enhanced Interactive TechStore - Advanced Features
// Global Variables - Use existing globals from main script
/* global cart, products, currentFilter, isLoading, showNotification, addToCart, scrollToSection, createProductCard, handleProductSearch */

// Initialize enhanced variables only if they don't exist
if (typeof wishlist === 'undefined') {
    var wishlist = [];
}
if (typeof compareList === 'undefined') {
    var compareList = [];
}

let voiceSearchActive = false;
let chatbotActive = false;
let arViewActive = false;
let currentUser = null;
let notifications = [];

// AI and ML Features
class AIRecommendationEngine {
    constructor() {
        this.userBehavior = JSON.parse(localStorage.getItem('userBehavior') || '{}');
        this.viewHistory = JSON.parse(localStorage.getItem('viewHistory') || '[]');
        this.purchaseHistory = JSON.parse(localStorage.getItem('purchaseHistory') || '[]');
    }

    trackUserBehavior(action, productId, category) {
        const timestamp = Date.now();
        const behaviorData = {
            action,
            productId,
            category,
            timestamp
        };

        if (!this.userBehavior[action]) {
            this.userBehavior[action] = [];
        }
        
        this.userBehavior[action].push(behaviorData);
        localStorage.setItem('userBehavior', JSON.stringify(this.userBehavior));
        
        // Update recommendations
        this.updateRecommendations();
    }

    getPersonalizedRecommendations(limit = 6) {
        const categoryPreferences = this.calculateCategoryPreferences();
        const priceRange = this.calculatePreferredPriceRange();
        
        let recommendations = products.filter(product => {
            const categoryScore = categoryPreferences[product.category] || 0;
            const priceScore = this.calculatePriceScore(product.price, priceRange);
            const popularityScore = product.reviews / 1000;
            
            product.recommendationScore = categoryScore + priceScore + popularityScore;
            return product.recommendationScore > 0.3;
        });

        return recommendations
            .sort((a, b) => b.recommendationScore - a.recommendationScore)
            .slice(0, limit);
    }

    calculateCategoryPreferences() {
        const preferences = {};
        const actions = ['view', 'cart', 'purchase'];
        
        actions.forEach(action => {
            if (this.userBehavior[action]) {
                this.userBehavior[action].forEach(item => {
                    const weight = action === 'purchase' ? 3 : action === 'cart' ? 2 : 1;
                    preferences[item.category] = (preferences[item.category] || 0) + weight;
                });
            }
        });

        // Normalize preferences
        const maxScore = Math.max(...Object.values(preferences));
        Object.keys(preferences).forEach(key => {
            preferences[key] = preferences[key] / maxScore;
        });

        return preferences;
    }

    calculatePreferredPriceRange() {
        const prices = [];
        ['view', 'cart', 'purchase'].forEach(action => {
            if (this.userBehavior[action]) {
                this.userBehavior[action].forEach(item => {
                    const product = products.find(p => p.id === item.productId);
                    if (product) prices.push(product.price);
                });
            }
        });

        if (prices.length === 0) return { min: 0, max: 2000 };

        const sorted = prices.sort((a, b) => a - b);
        const q1 = sorted[Math.floor(sorted.length * 0.25)];
        const q3 = sorted[Math.floor(sorted.length * 0.75)];
        
        return { min: q1 * 0.8, max: q3 * 1.2 };
    }

    calculatePriceScore(price, range) {
        if (price >= range.min && price <= range.max) return 1;
        if (price < range.min) return 0.8 - (range.min - price) / range.min;
        return 0.8 - (price - range.max) / range.max;
    }

    updateRecommendations() {
        const recommendations = this.getPersonalizedRecommendations();
        this.displayRecommendations(recommendations);
    }

    displayRecommendations(recommendations) {
        const container = document.getElementById('ai-recommendations');
        if (!container) return;

        container.innerHTML = `
            <div class="section-header">
                <h3><i class="fas fa-robot"></i> AI Recommendations for You</h3>
                <p>Based on your browsing and purchase history</p>
            </div>
            <div class="recommendations-grid">
                ${recommendations.map(product => this.createRecommendationCard(product)).join('')}
            </div>
        `;
    }

    createRecommendationCard(product) {
        return `
            <div class="recommendation-card" data-product-id="${product.id}">
                <div class="recommendation-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="ai-badge">AI Pick</div>
                </div>
                <div class="recommendation-info">
                    <h4>${product.name}</h4>
                    <div class="recommendation-score">
                        Match: ${Math.round(product.recommendationScore * 100)}%
                    </div>
                    <div class="recommendation-price">$${product.price}</div>
                    <button class="btn btn-sm btn-primary" onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
    }
}

// Voice Search Implementation
class VoiceSearchEngine {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.initializeVoiceRecognition();
    }

    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateVoiceUI(true);
                showNotification('Listening... Speak now!', 'info');
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.processVoiceCommand(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Voice recognition error:', event.error);
                showNotification('Voice search error. Please try again.', 'error');
                this.updateVoiceUI(false);
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateVoiceUI(false);
            };
        }
    }

    startListening() {
        if (this.recognition && !this.isListening) {
            this.recognition.start();
        } else {
            showNotification('Voice search not supported in this browser', 'error');
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    processVoiceCommand(transcript) {
        const command = transcript.toLowerCase();
        showNotification(`You said: "${transcript}"`, 'info');

        // Search for products
        if (command.includes('search') || command.includes('find') || command.includes('show')) {
            const searchTerm = this.extractSearchTerm(command);
            if (searchTerm) {
                this.performVoiceSearch(searchTerm);
            }
        }
        // Add to cart
        else if (command.includes('add to cart') || command.includes('buy')) {
            this.handleVoiceCartCommand(command);
        }
        // Navigation
        else if (command.includes('go to') || command.includes('navigate')) {
            this.handleVoiceNavigation(command);
        }
        // General search
        else {
            this.performVoiceSearch(transcript);
        }
    }

    extractSearchTerm(command) {
        const patterns = [
            /search for (.+)/,
            /find (.+)/,
            /show me (.+)/,
            /looking for (.+)/
        ];

        for (const pattern of patterns) {
            const match = command.match(pattern);
            if (match) return match[1];
        }

        return null;
    }

    performVoiceSearch(searchTerm) {
        const searchInput = document.getElementById('product-search');
        if (searchInput) {
            searchInput.value = searchTerm;
            handleProductSearch({ target: { value: searchTerm } });
            scrollToSection('products');
        }
    }

    handleVoiceCartCommand(command) {
        // Extract product name and add to cart
        const productName = command.replace(/add to cart|buy/g, '').trim();
        const product = products.find(p => 
            p.name.toLowerCase().includes(productName) ||
            productName.includes(p.name.toLowerCase())
        );

        if (product) {
            addToCart(product.id);
        } else {
            showNotification(`Product "${productName}" not found`, 'error');
        }
    }

    handleVoiceNavigation(command) {
        const sections = {
            'home': 'home',
            'products': 'products',
            'about': 'about',
            'contact': 'contact'
        };

        for (const [keyword, section] of Object.entries(sections)) {
            if (command.includes(keyword)) {
                scrollToSection(section);
                break;
            }
        }
    }

    updateVoiceUI(isListening) {
        const voiceBtn = document.getElementById('voice-search-btn');
        if (voiceBtn) {
            const icon = voiceBtn.querySelector('i');
            if (isListening) {
                icon.className = 'fas fa-microphone-slash';
                voiceBtn.classList.add('listening');
            } else {
                icon.className = 'fas fa-microphone';
                voiceBtn.classList.remove('listening');
            }
        }
    }
}

// Augmented Reality Product Preview
class ARProductViewer {
    constructor() {
        this.isARSupported = this.checkARSupport();
        this.currentModel = null;
    }

    checkARSupport() {
        return 'xr' in navigator && 'requestSession' in navigator.xr;
    }

    async initializeAR(productId) {
        if (!this.isARSupported) {
            this.showARFallback(productId);
            return;
        }

        try {
            const product = products.find(p => p.id === productId);
            if (!product) return;

            // Create AR viewer modal
            const arModal = this.createARModal(product);
            document.body.appendChild(arModal);
            
            // Initialize 3D model viewer
            this.initialize3DViewer(product);
            
        } catch (error) {
            console.error('AR initialization failed:', error);
            this.showARFallback(productId);
        }
    }

    createARModal(product) {
        const modal = document.createElement('div');
        modal.className = 'modal ar-modal';
        modal.innerHTML = `
            <div class="modal-content ar-content">
                <div class="modal-header">
                    <h3><i class="fas fa-cube"></i> AR Preview - ${product.name}</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="ar-viewer" id="ar-viewer-${product.id}">
                        <div class="ar-placeholder">
                            <i class="fas fa-cube"></i>
                            <p>Loading 3D model...</p>
                        </div>
                    </div>
                    <div class="ar-controls">
                        <button class="btn btn-primary" onclick="arViewer.startARSession(${product.id})">
                            <i class="fas fa-eye"></i> View in AR
                        </button>
                        <button class="btn btn-outline" onclick="arViewer.rotate3DModel()">
                            <i class="fas fa-sync-alt"></i> Rotate
                        </button>
                        <button class="btn btn-outline" onclick="arViewer.resetView()">
                            <i class="fas fa-undo"></i> Reset
                        </button>
                    </div>
                </div>
            </div>
        `;
        return modal;
    }

    initialize3DViewer(product) {
        // Simulate 3D model loading
        setTimeout(() => {
            const viewer = document.getElementById(`ar-viewer-${product.id}`);
            if (viewer) {
                viewer.innerHTML = `
                    <div class="model-3d">
                        <img src="${product.image}" alt="${product.name}" class="model-preview">
                        <div class="model-overlay">
                            <div class="model-info">
                                <h4>${product.name}</h4>
                                <p>Interactive 3D Preview</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        }, 1500);
    }

    showARFallback(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        showNotification('AR not supported. Showing 360° view instead.', 'info');
        this.show360View(product);
    }

    show360View(product) {
        const modal = document.createElement('div');
        modal.className = 'modal ar-modal';
        modal.innerHTML = `
            <div class="modal-content ar-content">
                <div class="modal-header">
                    <h3><i class="fas fa-sync-alt"></i> 360° View - ${product.name}</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="view-360">
                        <img src="${product.image}" alt="${product.name}" class="rotating-image">
                        <div class="rotation-indicator">
                            <i class="fas fa-mouse"></i>
                            <p>Drag to rotate</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    startARSession(productId) {
        showNotification('Starting AR session...', 'info');
        // In a real implementation, this would start the WebXR session
        setTimeout(() => {
            showNotification('AR session started! Point your camera at a flat surface.', 'success');
        }, 2000);
    }

    rotate3DModel() {
        const modelPreview = document.querySelector('.model-preview');
        if (modelPreview) {
            modelPreview.style.transform = `rotateY(${Math.random() * 360}deg)`;
        }
    }

    resetView() {
        const modelPreview = document.querySelector('.model-preview');
        if (modelPreview) {
            modelPreview.style.transform = 'rotateY(0deg)';
        }
    }
}

// Real-time Chat System
class ChatbotSystem {
    constructor() {
        this.isActive = false;
        this.messages = [];
        this.responses = this.initializeResponses();
    }

    initializeResponses() {
        return {
            greetings: [
                "Hello! How can I help you today?",
                "Hi there! What are you looking for?",
                "Welcome to TechStore! How may I assist you?"
            ],
            products: [
                "I can help you find the perfect product. What type of device are you interested in?",
                "Our latest smartphones and laptops are very popular. Would you like to see them?",
                "We have great deals on electronics. What's your budget range?"
            ],
            support: [
                "I'm here to help! What issue are you experiencing?",
                "Let me connect you with our support team for technical assistance.",
                "I can help with orders, returns, and general questions."
            ],
            default: [
                "I'm not sure I understand. Could you rephrase that?",
                "Let me help you with that. Can you provide more details?",
                "I'm still learning! Could you try asking differently?"
            ]
        };
    }

    toggle() {
        this.isActive = !this.isActive;
        const chatWidget = document.getElementById('chat-widget');
        
        if (this.isActive) {
            this.openChat();
        } else {
            this.closeChat();
        }
    }

    openChat() {
        let chatWidget = document.getElementById('chat-widget');
        
        if (!chatWidget) {
            chatWidget = this.createChatWidget();
            document.body.appendChild(chatWidget);
        }
        
        chatWidget.classList.add('active');
        
        if (this.messages.length === 0) {
            this.addMessage('bot', this.getRandomResponse('greetings'));
        }
    }

    closeChat() {
        const chatWidget = document.getElementById('chat-widget');
        if (chatWidget) {
            chatWidget.classList.remove('active');
        }
    }

    createChatWidget() {
        const widget = document.createElement('div');
        widget.id = 'chat-widget';
        widget.className = 'chat-widget';
        widget.innerHTML = `
            <div class="chat-header">
                <div class="chat-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="chat-info">
                    <h4>TechBot</h4>
                    <span class="chat-status">Online</span>
                </div>
                <button class="chat-close" onclick="chatbot.toggle()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="chat-messages" id="chat-messages">
                <!-- Messages will be added here -->
            </div>
            <div class="chat-input-container">
                <input type="text" id="chat-input" placeholder="Type your message..." />
                <button id="chat-send" onclick="chatbot.sendMessage()">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;

        // Add event listeners
        const chatInput = widget.querySelector('#chat-input');
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        return widget;
    }

    sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        this.addMessage('user', message);
        input.value = '';
        
        // Simulate typing indicator
        this.showTypingIndicator();
        
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage('bot', response);
        }, 1500);
    }

    addMessage(sender, text) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = `chat-message ${sender}`;
        
        messageElement.innerHTML = `
            <div class="message-content">
                ${text}
            </div>
            <div class="message-time">
                ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
        `;
        
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        this.messages.push({ sender, text, timestamp: Date.now() });
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        const typingElement = document.createElement('div');
        typingElement.className = 'chat-message bot typing-indicator';
        typingElement.id = 'typing-indicator';
        typingElement.innerHTML = `
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return this.getRandomResponse('greetings');
        }
        
        if (lowerMessage.includes('product') || lowerMessage.includes('phone') || lowerMessage.includes('laptop')) {
            return this.getRandomResponse('products');
        }
        
        if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('problem')) {
            return this.getRandomResponse('support');
        }
        
        if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
            return "Our products range from $200 to $2500. What's your budget range?";
        }
        
        if (lowerMessage.includes('shipping')) {
            return "We offer free shipping on orders over $100. Standard delivery takes 3-5 business days.";
        }
        
        return this.getRandomResponse('default');
    }

    getRandomResponse(category) {
        const responses = this.responses[category];
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

// Advanced Animation System
class AdvancedAnimations {
    constructor() {
        this.observers = new Map();
        this.initializeAnimations();
    }

    initializeAnimations() {
        this.setupScrollAnimations();
        this.setupHoverEffects();
        this.setupLoadingAnimations();
        this.setupParticleEffects();
    }

    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, observerOptions);

        // Observe elements
        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });

        this.observers.set('scroll', observer);
    }

    animateElement(element) {
        const animationType = element.dataset.animation || 'fadeInUp';
        const delay = element.dataset.delay || 0;
        
        setTimeout(() => {
            element.classList.add('animated', animationType);
        }, delay);
    }

    setupHoverEffects() {
        // 3D hover effects for product cards
        document.addEventListener('mousemove', (e) => {
            const cards = document.querySelectorAll('.product-card');
            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    const rotateX = (y - centerY) / 10;
                    const rotateY = (centerX - x) / 10;
                    
                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
                } else {
                    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
                }
            });
        });
    }

    setupLoadingAnimations() {
        // Skeleton loading animations
        this.createSkeletonLoaders();
    }

    createSkeletonLoaders() {
        const style = document.createElement('style');
        style.textContent = `
            .skeleton {
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: loading 1.5s infinite;
            }
            
            @keyframes loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `;
        document.head.appendChild(style);
    }

    setupParticleEffects() {
        // Create particle system for special effects
        this.createParticleSystem();
    }

    createParticleSystem() {
        const canvas = document.createElement('canvas');
        canvas.id = 'particle-canvas';
        canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
        `;
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        const particles = [];

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Create particles
        for (let i = 0; i < 50; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.1
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                
                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
                
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(99, 102, 241, ${particle.opacity})`;
                ctx.fill();
            });
            
            requestAnimationFrame(animate);
        };

        animate();
    }

    triggerSuccessAnimation(element) {
        element.classList.add('success-pulse');
        setTimeout(() => {
            element.classList.remove('success-pulse');
        }, 1000);
    }

    triggerErrorAnimation(element) {
        element.classList.add('error-shake');
        setTimeout(() => {
            element.classList.remove('error-shake');
        }, 500);
    }
}

// Social Features
class SocialFeatures {
    constructor() {
        this.reviews = JSON.parse(localStorage.getItem('userReviews') || '[]');
        this.socialShares = JSON.parse(localStorage.getItem('socialShares') || '{}');
    }

    shareProduct(productId, platform) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        const shareData = {
            title: `Check out ${product.name}`,
            text: `${product.description} - Only $${product.price}`,
            url: window.location.href
        };

        if (navigator.share && platform === 'native') {
            navigator.share(shareData);
        } else {
            this.shareToSocialPlatform(shareData, platform);
        }

        this.trackShare(productId, platform);
    }

    shareToSocialPlatform(data, platform) {
        const urls = {
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(data.url)}`,
            twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(data.text)}&url=${encodeURIComponent(data.url)}`,
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(data.url)}`,
            whatsapp: `https://wa.me/?text=${encodeURIComponent(data.text + ' ' + data.url)}`
        };

        if (urls[platform]) {
            window.open(urls[platform], '_blank', 'width=600,height=400');
        }
    }

    trackShare(productId, platform) {
        if (!this.socialShares[productId]) {
            this.socialShares[productId] = {};
        }
        
        this.socialShares[productId][platform] = (this.socialShares[productId][platform] || 0) + 1;
        localStorage.setItem('socialShares', JSON.stringify(this.socialShares));
    }

    addReview(productId, rating, comment) {
        const review = {
            id: Date.now(),
            productId,
            rating,
            comment,
            timestamp: Date.now(),
            helpful: 0
        };

        this.reviews.push(review);
        localStorage.setItem('userReviews', JSON.stringify(this.reviews));
        
        showNotification('Review added successfully!', 'success');
        this.displayReviews(productId);
    }

    displayReviews(productId) {
        const productReviews = this.reviews.filter(r => r.productId === productId);
        const container = document.getElementById(`reviews-${productId}`);
        
        if (container) {
            container.innerHTML = productReviews.map(review => `
                <div class="review-item">
                    <div class="review-header">
                        <div class="review-rating">
                            ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                        </div>
                        <div class="review-date">
                            ${new Date(review.timestamp).toLocaleDateString()}
                        </div>
                    </div>
                    <p class="review-comment">${review.comment}</p>
                    <div class="review-actions">
                        <button onclick="socialFeatures.markHelpful(${review.id})">
                            👍 Helpful (${review.helpful})
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }

    markHelpful(reviewId) {
        const review = this.reviews.find(r => r.id === reviewId);
        if (review) {
            review.helpful++;
            localStorage.setItem('userReviews', JSON.stringify(this.reviews));
            this.displayReviews(review.productId);
        }
    }
}

// Initialize all systems
const aiEngine = new AIRecommendationEngine();
const voiceSearch = new VoiceSearchEngine();
const arViewer = new ARProductViewer();
const chatbot = new ChatbotSystem();
const animations = new AdvancedAnimations();
const socialFeatures = new SocialFeatures();

// Enhanced DOM Elements and Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeEnhancedApp();
});

function initializeEnhancedApp() {
    // Wait for main app to initialize first
    if (typeof window.appInitialized === 'undefined' || !window.appInitialized) {
        setTimeout(initializeEnhancedApp, 100);
        return;
    }
    
    // Add enhanced UI elements
    addEnhancedUIElements();
    
    // Setup enhanced event listeners
    setupEnhancedEventListeners();
    
    // Initialize AI recommendations
    setTimeout(() => {
        if (products && products.length > 0) {
            aiEngine.updateRecommendations();
        }
    }, 2000);
}

function addEnhancedUIElements() {
    // Add voice search button
    const searchContainer = document.querySelector('.search-input-group');
    if (searchContainer) {
        const voiceBtn = document.createElement('button');
        voiceBtn.id = 'voice-search-btn';
        voiceBtn.className = 'voice-search-btn';
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        voiceBtn.title = 'Voice Search';
        voiceBtn.onclick = () => voiceSearch.startListening();
        searchContainer.appendChild(voiceBtn);
    }

    // Add chatbot button
    const chatBtn = document.createElement('button');
    chatBtn.id = 'chat-btn';
    chatBtn.className = 'chat-toggle-btn';
    chatBtn.innerHTML = '<i class="fas fa-comments"></i>';
    chatBtn.title = 'Chat with us';
    chatBtn.onclick = () => chatbot.toggle();
    document.body.appendChild(chatBtn);

    // Add AI recommendations section
    const productsSection = document.getElementById('products');
    if (productsSection) {
        const aiSection = document.createElement('div');
        aiSection.id = 'ai-recommendations';
        aiSection.className = 'ai-recommendations-section';
        productsSection.parentNode.insertBefore(aiSection, productsSection);
    }

    // Add AR buttons to product cards
    setTimeout(() => {
        document.querySelectorAll('.product-actions').forEach(actions => {
            const arBtn = document.createElement('button');
            arBtn.className = 'action-btn ar-btn';
            arBtn.innerHTML = '<i class="fas fa-cube"></i>';
            arBtn.title = 'View in AR';
            const productId = actions.closest('.product-card').dataset.productId;
            arBtn.onclick = () => arViewer.initializeAR(parseInt(productId));
            actions.appendChild(arBtn);
        });
    }, 1000);

    // Add social share buttons
    setTimeout(() => {
        document.querySelectorAll('.product-card').forEach(card => {
            const productId = parseInt(card.dataset.productId);
            const shareContainer = document.createElement('div');
            shareContainer.className = 'social-share-container';
            shareContainer.innerHTML = `
                <button class="share-btn" onclick="socialFeatures.shareProduct(${productId}, 'native')">
                    <i class="fas fa-share-alt"></i>
                </button>
                <div class="share-options">
                    <button onclick="socialFeatures.shareProduct(${productId}, 'facebook')">
                        <i class="fab fa-facebook"></i>
                    </button>
                    <button onclick="socialFeatures.shareProduct(${productId}, 'twitter')">
                        <i class="fab fa-twitter"></i>
                    </button>
                    <button onclick="socialFeatures.shareProduct(${productId}, 'whatsapp')">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                </div>
            `;
            card.appendChild(shareContainer);
        });
    }, 1500);
}

function setupEnhancedEventListeners() {
    // Enhanced scroll effects
    let ticking = false;
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                handleEnhancedScroll();
                ticking = false;
            });
            ticking = true;
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K for search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.getElementById('product-search');
            if (searchInput) searchInput.focus();
        }
        
        // Ctrl/Cmd + / for voice search
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            voiceSearch.startListening();
        }
        
        // Ctrl/Cmd + M for chat
        if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
            e.preventDefault();
            chatbot.toggle();
        }
    });

    // Enhanced product interactions
    document.addEventListener('click', (e) => {
        if (e.target.closest('.product-card')) {
            const productCard = e.target.closest('.product-card');
            const productId = parseInt(productCard.dataset.productId);
            
            // Track view for AI recommendations
            const product = products.find(p => p.id === productId);
            if (product) {
                aiEngine.trackUserBehavior('view', productId, product.category);
            }
        }
    });

    // Gesture support for mobile
    if ('ontouchstart' in window) {
        let startX, startY;
        
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            // Swipe gestures
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    // Swipe left - next product
                    console.log('Swipe left detected');
                } else {
                    // Swipe right - previous product
                    console.log('Swipe right detected');
                }
            }
        });
    }
}

function handleEnhancedScroll() {
    const scrollTop = window.pageYOffset;
    
    // Parallax effects
    const parallaxElements = document.querySelectorAll('.parallax');
    parallaxElements.forEach(element => {
        const speed = element.dataset.speed || 0.5;
        const yPos = -(scrollTop * speed);
        element.style.transform = `translateY(${yPos}px)`;
    });
    
    // Progress indicator
    const winHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    const scrollPercent = (scrollTop / (docHeight - winHeight)) * 100;
    
    let progressBar = document.getElementById('scroll-progress');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.id = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(90deg, #6366f1, #8b5cf6);
            z-index: 10000;
            transition: width 0.1s ease;
        `;
        document.body.appendChild(progressBar);
    }
    
    progressBar.style.width = `${scrollPercent}%`;
}

// Enhanced product card creation
function createEnhancedProductCard(product) {
    const card = createProductCard(product);
    card.dataset.productId = product.id;
    card.classList.add('animate-on-scroll');
    card.dataset.animation = 'fadeInUp';
    
    // Add enhanced interactions
    card.addEventListener('mouseenter', () => {
        animations.triggerSuccessAnimation(card);
    });
    
    return card;
}

// Enhanced add to cart with AI tracking
function enhancedAddToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        aiEngine.trackUserBehavior('cart', productId, product.category);
        addToCart(productId);
        animations.triggerSuccessAnimation(document.querySelector(`[data-product-id="${productId}"]`));
    }
}

// Export enhanced functions
window.enhancedAddToCart = enhancedAddToCart;
window.aiEngine = aiEngine;
window.voiceSearch = voiceSearch;
window.arViewer = arViewer;
window.chatbot = chatbot;
window.socialFeatures = socialFeatures;

// Performance monitoring
const performanceObserver = new PerformanceObserver((list) => {
    list.getEntries().forEach((entry) => {
        if (entry.entryType === 'measure') {
            console.log(`${entry.name}: ${entry.duration}ms`);
        }
    });
});

performanceObserver.observe({ entryTypes: ['measure'] });

// Service Worker for offline functionality
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(registration => {
            console.log('Enhanced SW registered:', registration);
        })
        .catch(error => {
            console.log('Enhanced SW registration failed:', error);
        });
}

console.log('🚀 Enhanced TechStore loaded with AI, AR, Voice Search, and more!');