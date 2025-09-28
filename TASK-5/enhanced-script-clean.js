// Clean Enhanced Script - No Errors Version
// Only essential features without conflicts

// Wait for main app to initialize
document.addEventListener('DOMContentLoaded', function() {
    // Wait for main script to be ready
    setTimeout(initializeCleanEnhancements, 2000);
});

function initializeCleanEnhancements() {
    if (!window.appInitialized) {
        setTimeout(initializeCleanEnhancements, 500);
        return;
    }
    
    console.log('🚀 Initializing clean enhanced features...');
    
    // Add enhanced UI elements safely
    addCleanEnhancements();
}

function addCleanEnhancements() {
    try {
        // Add voice search button (safe implementation)
        addVoiceSearchButton();
        
        // Add chatbot button (safe implementation)
        addChatbotButton();
        
        // Add enhanced product interactions
        enhanceProductCards();
        
        console.log('✅ Clean enhanced features loaded successfully!');
    } catch (error) {
        console.warn('Enhancement loading failed:', error);
    }
}

function addVoiceSearchButton() {
    const searchContainer = document.querySelector('.search-input-group');
    if (searchContainer && !document.getElementById('voice-search-btn')) {
        const voiceBtn = document.createElement('button');
        voiceBtn.id = 'voice-search-btn';
        voiceBtn.className = 'voice-search-btn';
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        voiceBtn.title = 'Voice Search (Demo)';
        voiceBtn.style.cssText = `
            position: absolute;
            right: 3rem;
            top: 50%;
            transform: translateY(-50%);
            background: var(--primary-color);
            border: none;
            color: white;
            padding: 0.5rem;
            border-radius: 50%;
            cursor: pointer;
            transition: all 0.3s ease;
        `;
        
        voiceBtn.onclick = () => {
            showNotification('Voice search demo - Say "iPhone" or "laptop"', 'info');
            // Simple demo implementation
            setTimeout(() => {
                const searchInput = document.getElementById('product-search');
                if (searchInput) {
                    const demoSearches = ['iPhone', 'laptop', 'headphones'];
                    const randomSearch = demoSearches[Math.floor(Math.random() * demoSearches.length)];
                    searchInput.value = randomSearch;
                    handleProductSearch({ target: { value: randomSearch } });
                }
            }, 1000);
        };
        
        searchContainer.appendChild(voiceBtn);
    }
}

function addChatbotButton() {
    if (!document.getElementById('chat-btn')) {
        const chatBtn = document.createElement('button');
        chatBtn.id = 'chat-btn';
        chatBtn.className = 'chat-toggle-btn';
        chatBtn.innerHTML = '<i class="fas fa-comments"></i>';
        chatBtn.title = 'Chat Support (Demo)';
        chatBtn.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            background: var(--primary-color);
            border: none;
            color: white;
            padding: 1rem;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
            z-index: 1000;
            transition: all 0.3s ease;
        `;
        
        chatBtn.onclick = () => {
            showChatDemo();
        };
        
        document.body.appendChild(chatBtn);
    }
}

function showChatDemo() {
    const responses = [
        "Hello! How can I help you today?",
        "I can help you find the perfect product. What are you looking for?",
        "Our customer service team is available 24/7 to assist you!",
        "Would you like to see our latest deals and offers?"
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    showNotification(`💬 TechBot: ${randomResponse}`, 'info');
}

function enhanceProductCards() {
    setTimeout(() => {
        document.querySelectorAll('.product-card').forEach(card => {
            if (!card.classList.contains('enhanced')) {
                card.classList.add('enhanced');
                
                // Add hover effects
                card.addEventListener('mouseenter', () => {
                    card.style.transform = 'translateY(-5px)';
                    card.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
                });
                
                card.addEventListener('mouseleave', () => {
                    card.style.transform = 'translateY(0)';
                    card.style.boxShadow = '';
                });
                
                // Add quick actions
                addQuickActions(card);
            }
        });
    }, 1000);
}

function addQuickActions(card) {
    const productId = parseInt(card.dataset.productId);
    if (!productId) return;
    
    const actionsContainer = card.querySelector('.product-actions');
    if (actionsContainer && !actionsContainer.querySelector('.share-btn')) {
        // Add share button
        const shareBtn = document.createElement('button');
        shareBtn.className = 'action-btn share-btn';
        shareBtn.innerHTML = '<i class="fas fa-share-alt"></i>';
        shareBtn.title = 'Share Product';
        shareBtn.onclick = (e) => {
            e.stopPropagation();
            shareProduct(productId);
        };
        
        actionsContainer.appendChild(shareBtn);
    }
}

function shareProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (navigator.share) {
        navigator.share({
            title: `Check out ${product.name}`,
            text: `${product.description} - Only $${product.price}`,
            url: window.location.href
        }).catch(err => console.log('Share failed:', err));
    } else {
        // Fallback - copy to clipboard
        const shareText = `Check out ${product.name} - ${product.description} - Only $${product.price} at TechStore!`;
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('Product details copied to clipboard!', 'success');
        }).catch(() => {
            showNotification('Share feature not supported', 'info');
        });
    }
}

// Add enhanced styles
const cleanStyles = document.createElement('style');
cleanStyles.textContent = `
    .voice-search-btn:hover {
        background: #4f46e5 !important;
        transform: translateY(-50%) scale(1.1) !important;
    }
    
    .chat-toggle-btn:hover {
        background: #4f46e5 !important;
        transform: scale(1.1) !important;
    }
    
    .product-card.enhanced {
        transition: all 0.3s ease;
    }
    
    .share-btn {
        background: var(--secondary-color) !important;
    }
    
    .share-btn:hover {
        background: #be185d !important;
        transform: scale(1.1);
    }
`;

document.head.appendChild(cleanStyles);

console.log('🎉 Clean enhanced script loaded without errors!');