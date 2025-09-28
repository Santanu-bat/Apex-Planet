// DOM Elements
const alertBtn = document.getElementById('alertBtn');
const colorBtn = document.getElementById('colorBtn');
const themeText = document.querySelector('.theme-text');
const skillProgresses = document.querySelectorAll('.skill-progress');
const navLinks = document.querySelectorAll('.nav-link');
const cards = document.querySelectorAll('.card');
const pixels = document.querySelectorAll('.pixel');

// Theme management
const themes = [
    { name: 'DEFAULT', class: '' },
    { name: 'CYBER BLUE', class: 'theme-blue' },
    { name: 'NEON PURPLE', class: 'theme-purple' },
    { name: 'RETRO RED', class: 'theme-red' }
];
let currentTheme = 0;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeAnimations();
    initializeSkillBars();
    initializeNavigation();
    initializePixelAnimation();
    initializeScrollEffects();
    updateThemeButton();
});

// Alert button functionality
alertBtn.addEventListener('click', function() {
    // Create custom alert with 8-bit styling
    showCustomAlert('🎮 SYSTEM MESSAGE', 'Welcome to the 8-Bit Web Development Experience!\n\nYou have successfully triggered a JavaScript event!');
});

// Theme change functionality
colorBtn.addEventListener('click', function() {
    currentTheme = (currentTheme + 1) % themes.length;
    document.body.className = themes[currentTheme].class;
    updateThemeButton();
    
    // Show theme change notification
    showNotification(`Theme changed to: ${themes[currentTheme].name}`);
    
    // Add theme change animation
    document.body.style.animation = 'themeTransition 0.5s ease-in-out';
    setTimeout(() => {
        document.body.style.animation = '';
    }, 500);
});

// Update theme button appearance
function updateThemeButton() {
    // Always show "CHANGE THEME" regardless of current theme
    themeText.textContent = 'CHANGE THEME';
    
    // Add a subtle pulse effect when theme changes
    colorBtn.style.animation = 'buttonPulse 0.3s ease-out';
    setTimeout(() => {
        colorBtn.style.animation = '';
    }, 300);
}

// Custom alert function
function showCustomAlert(title, message) {
    // Remove existing alert if any
    const existingAlert = document.querySelector('.custom-alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    // Create alert element
    const alertDiv = document.createElement('div');
    alertDiv.className = 'custom-alert';
    alertDiv.innerHTML = `
        <div class="alert-content">
            <div class="alert-header">
                <h3>${title}</h3>
                <button class="alert-close">&times;</button>
            </div>
            <div class="alert-body">
                <p>${message.replace(/\n/g, '<br>')}</p>
            </div>
            <div class="alert-footer">
                <button class="btn btn-primary alert-ok">OK</button>
            </div>
        </div>
    `;

    // Add styles for custom alert
    const alertStyles = `
        .custom-alert {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
        }
        
        .alert-content {
            background: var(--bg-card);
            border: 2px solid var(--primary-color);
            border-radius: 8px;
            max-width: 500px;
            width: 90%;
            box-shadow: var(--shadow-glow);
            animation: slideInDown 0.3s ease-out;
        }
        
        .alert-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            border-bottom: 1px solid var(--primary-color);
        }
        
        .alert-header h3 {
            color: var(--primary-color);
            font-size: 12px;
            margin: 0;
        }
        
        .alert-close {
            background: none;
            border: none;
            color: var(--text-secondary);
            font-size: 20px;
            cursor: pointer;
            padding: 0;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .alert-close:hover {
            color: var(--primary-color);
        }
        
        .alert-body {
            padding: 20px;
        }
        
        .alert-body p {
            color: var(--text-secondary);
            font-size: 10px;
            line-height: 1.6;
            margin: 0;
        }
        
        .alert-footer {
            padding: 20px;
            text-align: right;
            border-top: 1px solid var(--primary-color);
        }
        
        .alert-ok {
            font-size: 10px;
            padding: 10px 20px;
        }
        
        @keyframes slideInDown {
            from {
                transform: translateY(-50px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        
        @keyframes themeTransition {
            0% { filter: brightness(1); }
            50% { filter: brightness(1.2) saturate(1.3); }
            100% { filter: brightness(1); }
        }
        
        @keyframes buttonPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
    `;

    // Add styles to head if not already added
    if (!document.querySelector('#alert-styles')) {
        const styleSheet = document.createElement('style');
        styleSheet.id = 'alert-styles';
        styleSheet.textContent = alertStyles;
        document.head.appendChild(styleSheet);
    }

    document.body.appendChild(alertDiv);

    // Close functionality
    const closeAlert = () => {
        alertDiv.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => alertDiv.remove(), 300);
    };

    alertDiv.querySelector('.alert-close').addEventListener('click', closeAlert);
    alertDiv.querySelector('.alert-ok').addEventListener('click', closeAlert);
    alertDiv.addEventListener('click', (e) => {
        if (e.target === alertDiv) closeAlert();
    });
}

// Notification system
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    const notificationStyles = `
        .notification {
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--bg-card);
            color: var(--primary-color);
            padding: 15px 20px;
            border: 2px solid var(--primary-color);
            border-radius: 4px;
            font-size: 10px;
            z-index: 9999;
            animation: slideInRight 0.3s ease-out, fadeOut 0.3s ease-out 2.7s;
            box-shadow: var(--shadow-glow);
            max-width: 280px;
            text-shadow: 0 0 5px var(--primary-color);
            backdrop-filter: blur(10px);
        }
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;
    
    if (!document.querySelector('#notification-styles')) {
        const styleSheet = document.createElement('style');
        styleSheet.id = 'notification-styles';
        styleSheet.textContent = notificationStyles;
        document.head.appendChild(styleSheet);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Initialize skill bars animation
function initializeSkillBars() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progress = entry.target;
                const width = progress.getAttribute('data-width');
                setTimeout(() => {
                    progress.style.width = width + '%';
                }, 200);
            }
        });
    }, { threshold: 0.5 });

    skillProgresses.forEach(progress => {
        observer.observe(progress);
    });
}

// Smooth scrolling navigation
function initializeNavigation() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Pixel animation
function initializePixelAnimation() {
    let animationInterval;
    
    const animatePixels = () => {
        pixels.forEach((pixel, index) => {
            setTimeout(() => {
                pixel.classList.toggle('active');
            }, index * 100);
        });
    };
    
    // Start animation
    animationInterval = setInterval(animatePixels, 3000);
    
    // Pause on hover
    const pixelArt = document.querySelector('.pixel-art');
    if (pixelArt) {
        pixelArt.addEventListener('mouseenter', () => {
            clearInterval(animationInterval);
        });
        
        pixelArt.addEventListener('mouseleave', () => {
            animationInterval = setInterval(animatePixels, 3000);
        });
    }
}

// Scroll effects and animations
function initializeScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);

    // Observe cards and sections
    cards.forEach(card => observer.observe(card));
    
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => observer.observe(section));
}

// Initialize page animations
function initializeAnimations() {
    // Add fade-in class to elements that should animate on load
    const animatedElements = document.querySelectorAll('.hero-content, .hero-image');
    animatedElements.forEach((element, index) => {
        setTimeout(() => {
            element.classList.add('fade-in');
        }, index * 200);
    });
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Press 'T' to change theme
    if (e.key.toLowerCase() === 't') {
        colorBtn.click();
    }
    
    // Press 'A' to trigger alert
    if (e.key.toLowerCase() === 'a') {
        alertBtn.click();
    }
    
    // Press Escape to close any open alerts
    if (e.key === 'Escape') {
        const alert = document.querySelector('.custom-alert');
        if (alert) {
            alert.querySelector('.alert-close').click();
        }
    }
});

// Header scroll effect
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > lastScrollTop && scrollTop > 100) {
        // Scrolling down
        header.style.transform = 'translateY(-100%)';
    } else {
        // Scrolling up
        header.style.transform = 'translateY(0)';
    }
    
    lastScrollTop = scrollTop;
});

// Add some interactive effects to buttons
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-3px) scale(1.05)';
    });
    
    btn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
    
    btn.addEventListener('mousedown', function() {
        this.style.transform = 'translateY(0) scale(0.95)';
    });
    
    btn.addEventListener('mouseup', function() {
        this.style.transform = 'translateY(-3px) scale(1.05)';
    });
});

// Console welcome message
console.log(`
🎮 Welcome to 8-Bit Web Development!
=====================================
Keyboard Shortcuts:
- Press 'T' to change theme
- Press 'A' to trigger alert
- Press 'Escape' to close alerts

This webpage demonstrates:
✓ Semantic HTML structure
✓ Advanced CSS with animations
✓ Interactive JavaScript functionality
✓ Responsive design principles
✓ 8-bit retro aesthetic

Current Theme: ${themes[currentTheme].name}

Enjoy exploring! 🚀
`);

// Add some fun easter eggs
let konamiCode = [];
const konamiSequence = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.code);
    
    if (konamiCode.length > konamiSequence.length) {
        konamiCode.shift();
    }
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        showCustomAlert('🎉 KONAMI CODE ACTIVATED!', 'You found the secret! You are a true retro gaming enthusiast!\n\n30 extra lives granted! 🎮');
        konamiCode = [];
        
        // Add special effect
        document.body.style.animation = 'rainbow 2s ease-in-out';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 2000);
    }
});

// Add rainbow animation for easter egg
const rainbowStyles = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        25% { filter: hue-rotate(90deg); }
        50% { filter: hue-rotate(180deg); }
        75% { filter: hue-rotate(270deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;

const rainbowStyleSheet = document.createElement('style');
rainbowStyleSheet.textContent = rainbowStyles;
document.head.appendChild(rainbowStyleSheet);

// Contact Form Functionality
const contactForm = document.getElementById('contactForm');
const formSubmit = document.querySelector('.form-submit');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Add loading state
        formSubmit.classList.add('loading');
        
        // Simulate form submission
        setTimeout(() => {
            formSubmit.classList.remove('loading');
            showCustomAlert('📧 MESSAGE SENT!', 'Thank you for your message! I\'ll get back to you soon.\n\nThis is a demo form - no actual email was sent.');
            contactForm.reset();
        }, 2000);
    });
}

// Contact Stats Animation
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.getAttribute('data-count'));
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;
                
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    entry.target.textContent = Math.floor(current);
                }, 16);
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

// Initialize stats animation
animateStats();

// Innovation Section Functionality
const demoBtn = document.getElementById('demoBtn');
const themePreviewsContainer = document.querySelector('.innovation-demo');

if (demoBtn) {
    demoBtn.addEventListener('click', function() {
        // Create ripple effect
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
        `;
        
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (rect.width / 2 - size / 2) + 'px';
        ripple.style.top = (rect.height / 2 - size / 2) + 'px';
        
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
        
        showNotification('🎉 Interactive demo activated!');
    });
}

// Theme preview functionality
const themePreviews = document.querySelectorAll('.theme-preview');
themePreviews.forEach((preview, index) => {
    preview.addEventListener('click', function() {
        currentTheme = index;
        document.body.className = themes[currentTheme].class;
        updateThemeButton();
        showNotification(`Theme preview: ${themes[currentTheme].name}`);
    });
});


// Tilt effect for innovation cards
const innovationCards = document.querySelectorAll('[data-tilt]');
innovationCards.forEach(card => {
    card.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
    });
});

// Enhanced navigation with smooth scrolling to new sections
const newNavLinks = ['innovations'];
newNavLinks.forEach(section => {
    // Add navigation functionality for new sections if needed
    const sectionElement = document.getElementById(section);
    if (sectionElement) {
        // Add intersection observer for section highlighting
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Could add active nav highlighting here
                }
            });
        }, { threshold: 0.3 });
        
        observer.observe(sectionElement);
    }
});

// Add ripple effect styles
const rippleStyles = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;

const rippleStyleSheet = document.createElement('style');
rippleStyleSheet.textContent = rippleStyles;
document.head.appendChild(rippleStyleSheet);

// Redesigned Contact Section Functionality

// Typing animation for contact subtitle
const typingMessages = [
    "Let's build something amazing together!",
    "Ready to collaborate on your next project?",
    "Have a question? I'm here to help!",
    "Looking for a developer? You found one!",
    "Let's turn your ideas into reality!"
];

let currentMessageIndex = 0;
let currentCharIndex = 0;
let isDeleting = false;
const typingSpeed = 100;
const deletingSpeed = 50;
const pauseTime = 2000;

function typeWriter() {
    const typingElement = document.getElementById('typingText');
    if (!typingElement) return;

    const currentMessage = typingMessages[currentMessageIndex];
    
    if (isDeleting) {
        typingElement.textContent = currentMessage.substring(0, currentCharIndex - 1);
        currentCharIndex--;
        
        if (currentCharIndex === 0) {
            isDeleting = false;
            currentMessageIndex = (currentMessageIndex + 1) % typingMessages.length;
            setTimeout(typeWriter, 500);
            return;
        }
        setTimeout(typeWriter, deletingSpeed);
    } else {
        typingElement.textContent = currentMessage.substring(0, currentCharIndex + 1);
        currentCharIndex++;
        
        if (currentCharIndex === currentMessage.length) {
            isDeleting = true;
            setTimeout(typeWriter, pauseTime);
            return;
        }
        setTimeout(typeWriter, typingSpeed);
    }
}

// Start typing animation
setTimeout(typeWriter, 1000);

// Contact method actions
const actionButtons = document.querySelectorAll('.action-btn');
actionButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const action = this.getAttribute('data-action');
        
        switch(action) {
            case 'email':
                window.location.href = 'mailto:santanudebnathbca2026@gmail.com?subject=Hello from your website!';
                showNotification('📧 Opening email client...');
                break;
            case 'github':
                window.open('https://github.com/Santanu-bat', '_blank');
                showNotification('🐙 Opening GitHub profile...');
                break;
            case 'linkedin':
                window.open('https://www.linkedin.com/in/santanudebna1h/', '_blank');
                showNotification('💼 Opening LinkedIn profile...');
                break;
        }
    });
});

// Advanced contact form functionality
const advancedForm = document.getElementById('advancedContactForm');
const submitBtn = document.getElementById('submitMessage');
const clearBtn = document.getElementById('clearForm');
const formStatus = document.getElementById('formStatus');
const charCounter = document.getElementById('charCount');
const messageContent = document.getElementById('messageContent');

// Character counter
if (messageContent && charCounter) {
    messageContent.addEventListener('input', function() {
        const count = this.value.length;
        charCounter.textContent = count;
        
        if (count > 450) {
            charCounter.style.color = '#ff5f57';
        } else if (count > 350) {
            charCounter.style.color = '#ffbd2e';
        } else {
            charCounter.style.color = 'var(--text-secondary)';
        }
    });
}

// Form validation
function validateForm() {
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const type = document.getElementById('messageType').value;
    const message = document.getElementById('messageContent').value.trim();
    
    let isValid = true;
    
    // Name validation
    const nameValidation = document.getElementById('nameValidation');
    if (name.length < 2) {
        nameValidation.textContent = 'Name must be at least 2 characters';
        nameValidation.className = 'validation-feedback invalid';
        isValid = false;
    } else {
        nameValidation.textContent = '✓ Valid name';
        nameValidation.className = 'validation-feedback valid';
    }
    
    // Email validation
    const emailValidation = document.getElementById('emailValidation');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        emailValidation.textContent = 'Please enter a valid email address';
        emailValidation.className = 'validation-feedback invalid';
        isValid = false;
    } else {
        emailValidation.textContent = '✓ Valid email';
        emailValidation.className = 'validation-feedback valid';
    }
    
    // Message validation
    const messageValidation = document.getElementById('messageValidation');
    if (message.length < 10) {
        messageValidation.textContent = 'Message must be at least 10 characters';
        messageValidation.className = 'validation-feedback invalid';
        isValid = false;
    } else if (message.length > 500) {
        messageValidation.textContent = 'Message must be less than 500 characters';
        messageValidation.className = 'validation-feedback invalid';
        isValid = false;
    } else {
        messageValidation.textContent = '✓ Valid message';
        messageValidation.className = 'validation-feedback valid';
    }
    
    return isValid;
}

// Real-time validation
const formInputs = document.querySelectorAll('#advancedContactForm input, #advancedContactForm textarea, #advancedContactForm select');
formInputs.forEach(input => {
    input.addEventListener('blur', validateForm);
    input.addEventListener('input', function() {
        if (this.value.trim()) {
            validateForm();
        }
    });
});

// Form submission
if (advancedForm) {
    advancedForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!validateForm()) {
            showNotification('❌ Please fix the errors before submitting');
            return;
        }
        
        // Update form status
        formStatus.textContent = 'SENDING';
        formStatus.style.background = 'rgba(255, 189, 46, 0.2)';
        formStatus.style.color = '#ffbd2e';
        formStatus.style.borderColor = '#ffbd2e';
        
        // Add loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        
        // Simulate form submission
        setTimeout(() => {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            
            formStatus.textContent = 'SENT';
            formStatus.style.background = 'rgba(40, 202, 66, 0.2)';
            formStatus.style.color = '#28ca42';
            formStatus.style.borderColor = '#28ca42';
            
            showCustomAlert('🚀 MESSAGE SENT!', 'Thank you for your message! I\'ll get back to you within 24 hours.\n\nThis is a demo form - no actual email was sent.');
            
            // Reset form after success
            setTimeout(() => {
                advancedForm.reset();
                document.querySelectorAll('.validation-feedback').forEach(feedback => {
                    feedback.textContent = '';
                    feedback.className = 'validation-feedback';
                });
                charCounter.textContent = '0';
                formStatus.textContent = 'READY';
                formStatus.style.background = 'rgba(var(--primary-rgb), 0.2)';
                formStatus.style.color = 'var(--primary-color)';
                formStatus.style.borderColor = 'var(--primary-color)';
            }, 3000);
        }, 2500);
    });
}

// Clear form functionality
if (clearBtn) {
    clearBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to clear the form?')) {
            advancedForm.reset();
            document.querySelectorAll('.validation-feedback').forEach(feedback => {
                feedback.textContent = '';
                feedback.className = 'validation-feedback';
            });
            charCounter.textContent = '0';
            showNotification('🗑️ Form cleared');
        }
    });
}

// Dashboard controls
const refreshStatsBtn = document.getElementById('refreshStats');
const toggleViewBtn = document.getElementById('toggleView');

if (refreshStatsBtn) {
    refreshStatsBtn.addEventListener('click', function() {
        // Animate refresh
        this.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            this.style.transform = 'rotate(0deg)';
        }, 500);
        
        // Re-animate stats
        const statNumbers = document.querySelectorAll('.stat-number[data-count]');
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-count'));
            const duration = 1000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                stat.textContent = Math.floor(current);
            }, 16);
        });
        
        showNotification('↻ Stats refreshed!');
    });
}

if (toggleViewBtn) {
    let isCompactView = false;
    toggleViewBtn.addEventListener('click', function() {
        const statsGrid = document.querySelector('.stats-grid');
        isCompactView = !isCompactView;
        
        if (isCompactView) {
            statsGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(150px, 1fr))';
            this.textContent = '⊟';
            showNotification('⊞ Compact view enabled');
        } else {
            statsGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
            this.textContent = '⊞';
            showNotification('⊞ Normal view enabled');
        }
    });
}

// Enhanced stats animation with intersection observer
function initializeContactStats() {
    const statNumbers = document.querySelectorAll('.contact-dashboard .stat-number[data-count]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.getAttribute('data-count'));
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;
                
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    entry.target.textContent = Math.floor(current);
                }, 16);
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

// Initialize contact stats
initializeContactStats();

// Update timezone display
function updateTimezone() {
    const timezoneElement = document.getElementById('timezone');
    if (timezoneElement) {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const offset = new Date().getTimezoneOffset();
        const hours = Math.floor(Math.abs(offset) / 60);
        const minutes = Math.abs(offset) % 60;
        const sign = offset <= 0 ? '+' : '-';
        
        timezoneElement.textContent = `UTC${sign}${hours}:${minutes.toString().padStart(2, '0')}`;
    }
}

// Update response time based on current time
function updateResponseTime() {
    const responseTimeElement = document.getElementById('responseTime');
    if (responseTimeElement) {
        const hour = new Date().getHours();
        if (hour >= 9 && hour <= 18) {
            responseTimeElement.textContent = '< 2H';
        } else if (hour >= 19 && hour <= 23) {
            responseTimeElement.textContent = '< 6H';
        } else {
            responseTimeElement.textContent = '< 24H';
        }
    }
}

// Initialize time-based updates
updateTimezone();
updateResponseTime();

// Update response time every hour
setInterval(updateResponseTime, 3600000);

// Method card hover effects
const methodCards = document.querySelectorAll('.method-card');
methodCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        const icon = this.querySelector('.icon-pixel-art');
        if (icon) {
            icon.style.transform = 'scale(1.1) rotate(5deg)';
        }
    });
    
    card.addEventListener('mouseleave', function() {
        const icon = this.querySelector('.icon-pixel-art');
        if (icon) {
            icon.style.transform = 'scale(1) rotate(0deg)';
        }
    });
});

// Update console message with new contact features
console.log(`
🎮 Welcome to 8-Bit Web Development! (Redesigned Contact Edition)