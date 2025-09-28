// DOM Elements
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('form-message');
const todoInput = document.getElementById('todoInput');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompleted');

// To-Do List Data
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let todoIdCounter = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize form validation
    setupFormValidation();
    
    // Initialize to-do list
    setupTodoList();
    renderTodos();
    updateTodoCount();
    
    // Initialize smooth scrolling for navigation
    setupSmoothScrolling();
    
     // Initialize enhanced scroll animations
    setupScrollAnimations();
    
    // Initialize skill progress bars
    setupSkillBars();
    
    // Initialize interactive demos
    setupInteractiveDemos();
    
    // Initialize theme switcher
    setupThemeSwitcher();
    
    // Add enhanced visual effects
    setupEnhancedEffects();
}

// Form Validation
function setupFormValidation() {
    if (!contactForm) return;
    
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    
    // Real-time validation
    nameInput?.addEventListener('blur', () => validateField(nameInput, 'Name is required'));
    emailInput?.addEventListener('blur', () => validateEmail(emailInput));
    messageInput?.addEventListener('blur', () => validateField(messageInput, 'Message is required'));
    
    // Form submission
    contactForm.addEventListener('submit', handleFormSubmit);
}

function validateField(field, errorMessage) {
    const value = field.value.trim();
    
    if (!value) {
        showFieldError(field, errorMessage);
        return false;
    } else {
        clearFieldError(field);
        return true;
    }
}

function validateEmail(emailField) {
    const email = emailField.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
        showFieldError(emailField, 'Email is required');
        return false;
    } else if (!emailRegex.test(email)) {
        showFieldError(emailField, 'Please enter a valid email address');
        return false;
    } else {
        clearFieldError(emailField);
        return true;
    }
}

function showFieldError(field, message) {
    field.style.borderColor = '#ff0000';
    field.style.boxShadow = '0 0 15px rgba(255, 0, 0, 0.3)';
    field.style.animation = 'shake 0.5s ease-in-out';
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.color = '#ff0000';
    errorDiv.style.fontSize = '0.9rem';
    errorDiv.style.marginTop = '0.5rem';
    errorDiv.style.animation = 'fade-in 0.3s ease-in-out';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.style.borderColor = 'rgba(0, 255, 224, 0.3)';
    field.style.boxShadow = 'none';
    field.style.animation = 'none';
    
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    
    // Validate all fields
    const isNameValid = validateField(nameInput, 'Name is required');
    const isEmailValid = validateEmail(emailInput);
    const isMessageValid = validateField(messageInput, 'Message is required');
    
    if (isNameValid && isEmailValid && isMessageValid) {
        // Simulate form submission with loading effect
        const submitBtn = contactForm.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            showFormMessage('Message sent successfully! Thank you for your feedback.', 'success');
            contactForm.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            // Clear any remaining field errors
            [nameInput, emailInput, messageInput].forEach(field => clearFieldError(field));
        }, 1500);
    } else {
        showFormMessage('Please correct the errors above and try again.', 'error');
    }
}

function showFormMessage(message, type) {
    if (!formMessage) return;
    
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    
    // Hide message after 5 seconds
    setTimeout(() => {
        formMessage.style.opacity = '0';
        setTimeout(() => {
            formMessage.className = 'form-message';
            formMessage.textContent = '';
            formMessage.style.opacity = '1';
        }, 300);
    }, 5000);
}

// To-Do List Functionality
function setupTodoList() {
    if (!addTodoBtn || !todoInput) return;
    
    addTodoBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    clearCompletedBtn?.addEventListener('click', clearCompleted);
}

function addTodo() {
    const text = todoInput.value.trim();
    
    if (!text) {
        todoInput.style.borderColor = '#ff0000';
        todoInput.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            todoInput.style.borderColor = 'rgba(0, 255, 224, 0.3)';
            todoInput.style.animation = 'none';
        }, 500);
        return;
    }
    
    const todo = {
        id: todoIdCounter++,
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(todo);
    saveTodos();
    renderTodos();
    updateTodoCount();
    
    todoInput.value = '';
    todoInput.style.borderColor = 'rgba(0, 255, 224, 0.3)';
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateTodoCount();
    }
}

function deleteTodo(id) {
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    if (todoElement) {
        todoElement.style.animation = 'slide-up 0.3s ease-in-out reverse';
        setTimeout(() => {
            todos = todos.filter(t => t.id !== id);
            saveTodos();
            renderTodos();
            updateTodoCount();
        }, 300);
    }
}

function clearCompleted() {
    const completedCount = todos.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        return;
    }
    
    todos = todos.filter(t => !t.completed);
    saveTodos();
    renderTodos();
    updateTodoCount();
}

function renderTodos() {
    if (!todoList) return;
    
    todoList.innerHTML = '';
    
    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', todo.id);
        li.style.animation = `slide-up 0.3s ease-in-out ${index * 0.1}s both`;
        
        li.innerHTML = `
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <div class="todo-actions">
                <button class="todo-btn complete-btn" onclick="toggleTodo(${todo.id})">
                    ${todo.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="todo-btn delete-btn" onclick="deleteTodo(${todo.id})">
                    Delete
                </button>
            </div>
        `;
        
        todoList.appendChild(li);
    });
}

function updateTodoCount() {
    if (!todoCount) return;
    
    const remainingCount = todos.filter(t => !t.completed).length;
    const totalCount = todos.length;
    
    if (totalCount === 0) {
        todoCount.textContent = 'No tasks yet';
    } else if (remainingCount === 0) {
        todoCount.textContent = 'All tasks completed! 🎉';
    } else {
        todoCount.textContent = `${remainingCount} of ${totalCount} tasks remaining`;
    }
}

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Smooth Scrolling Navigation
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 100;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Update active nav link
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });
}

// Enhanced Scroll Animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Add stagger effect for different elements
                if (entry.target.classList.contains('objectives-grid')) {
                    const cards = entry.target.querySelectorAll('.objective-card');
                    cards.forEach((card, index) => {
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, index * 200);
                    });
                }
                
                if (entry.target.classList.contains('skills-grid')) {
                    const categories = entry.target.querySelectorAll('.skill-category');
                    categories.forEach((category, index) => {
                        setTimeout(() => {
                            category.style.opacity = '1';
                            category.style.transform = 'translateY(0)';
                        }, index * 300);
                    });
                }
                
                if (entry.target.classList.contains('demo-grid')) {
                    const demos = entry.target.querySelectorAll('.demo-card');
                    demos.forEach((demo, index) => {
                        setTimeout(() => {
                            demo.style.opacity = '1';
                            demo.style.transform = 'translateY(0)';
                        }, index * 250);
                    });
                }
            }
        });
    }, observerOptions);
    
    // Observe sections and grids
    const elementsToObserve = [
        '.section',
        '.objectives-grid',
        '.skills-grid', 
        '.demo-grid',
        '.progress-container'
    ];
    
    elementsToObserve.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            observer.observe(element);
        });
    });
    
    // Observe individual cards
    const cards = document.querySelectorAll('.objective-card, .skill-category, .demo-card');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });
}

// Skill Progress Bars Animation
function setupSkillBars() {
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const skillBars = entry.target.querySelectorAll('.skill-progress');
                skillBars.forEach((bar, index) => {
                    setTimeout(() => {
                        const width = bar.getAttribute('data-width');
                        bar.style.width = width;
                    }, index * 300);
                });
            }
        });
    }, { threshold: 0.5 });

    const skillSections = document.querySelectorAll('.skill-category');
    skillSections.forEach(section => skillObserver.observe(section));
}

// Interactive Demos
function setupInteractiveDemos() {
    // Animation demo
    const animationBox = document.getElementById('animationBox');
    const animBtns = document.querySelectorAll('.anim-btn');
    
    animBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const animation = btn.getAttribute('data-animation');
            if (animationBox) {
                animationBox.className = 'demo-box';
                
                setTimeout(() => {
                    animationBox.classList.add(animation);
                }, 10);
                
                setTimeout(() => {
                    animationBox.classList.remove(animation);
                }, 1000);
            }
        });
    });

    // Responsive demo
    const deviceBtns = document.querySelectorAll('.device-btn');
    const devicePreview = document.getElementById('devicePreview');
    
    deviceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            deviceBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const device = btn.getAttribute('data-device');
            if (devicePreview) {
                devicePreview.className = `device-preview ${device}`;
                
                const content = devicePreview.querySelector('.preview-content');
                if (content) {
                    content.textContent = `${device.charAt(0).toUpperCase() + device.slice(1)} Layout Preview`;
                }
            }
        });
    });
}

// Theme Switcher
function setupThemeSwitcher() {
    const themeBtns = document.querySelectorAll('.theme-btn');
    
    const themes = {
        cyan: {
            primary: '#00ffe0',
            secondary: '#00b8a3'
        },
        purple: {
            primary: '#a855f7',
            secondary: '#7c3aed'
        },
        orange: {
            primary: '#f97316',
            secondary: '#ea580c'
        },
        green: {
            primary: '#10b981',
            secondary: '#059669'
        }
    };
    
    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            themeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const theme = btn.getAttribute('data-theme');
            const colors = themes[theme];
            
            if (colors) {
                updateThemeColors(colors.primary, colors.secondary);
            }
        });
    });
}

function updateThemeColors(primary, secondary) {
    // Convert hex colors to rgba values for different opacity levels
    const hexToRgba = (hex, alpha) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    
    // Update CSS custom properties
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', primary);
    root.style.setProperty('--theme-secondary', secondary);
    root.style.setProperty('--theme-primary-80', hexToRgba(primary, 0.8));
    root.style.setProperty('--theme-primary-66', hexToRgba(primary, 0.66));
    root.style.setProperty('--theme-primary-50', hexToRgba(primary, 0.5));
    root.style.setProperty('--theme-primary-40', hexToRgba(primary, 0.4));
    root.style.setProperty('--theme-primary-30', hexToRgba(primary, 0.3));
    root.style.setProperty('--theme-primary-20', hexToRgba(primary, 0.2));
    root.style.setProperty('--theme-primary-10', hexToRgba(primary, 0.1));
    root.style.setProperty('--theme-primary-05', hexToRgba(primary, 0.05));
}

// Enhanced Visual Effects
function setupEnhancedEffects() {
    // Parallax effect for hero section
    let ticking = false;
    
    function updateParallax() {
        const scrolled = window.pageYOffset;
        const heroSection = document.querySelector('.hero-section');
        
        if (heroSection) {
            const speed = scrolled * 0.3;
            heroSection.style.transform = `translateY(${speed}px)`;
        }
        
        ticking = false;
    }
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    });
    
    // Typing effect for hero title
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        heroTitle.style.borderRight = '2px solid #00ffe0';
        
        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                heroTitle.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 80);
            } else {
                setTimeout(() => {
                    heroTitle.style.borderRight = 'none';
                }, 1000);
            }
        };
        
        setTimeout(typeWriter, 1000);
    }
    
    // Floating particles effect
    createFloatingParticles();
    
    // Enhanced card hover effects
    setupCardEffects();
    
    // Navbar scroll effect
    setupNavbarEffects();
}

function createFloatingParticles() {
    const particleContainer = document.createElement('div');
    particleContainer.className = 'particles-container';
    particleContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
        overflow: hidden;
    `;
    
    document.body.appendChild(particleContainer);
    
    for (let i = 0; i < 30; i++) {
        createParticle(particleContainer);
    }
}

function createParticle(container) {
    const particle = document.createElement('div');
    const size = Math.random() * 3 + 1;
    const duration = Math.random() * 15 + 10;
    
    particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: var(--theme-primary);
        border-radius: 50%;
        opacity: ${Math.random() * 0.5 + 0.1};
        left: ${Math.random() * 100}%;
        top: 100%;
        animation: floatUp ${duration}s linear infinite;
    `;
    
    // Add CSS animation
    if (!document.getElementById('particle-styles')) {
        const style = document.createElement('style');
        style.id = 'particle-styles';
        style.textContent = `
            @keyframes floatUp {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 0;
                }
                10% {
                    opacity: 1;
                }
                90% {
                    opacity: 1;
                }
                100% {
                    transform: translateY(-100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    container.appendChild(particle);
    
    // Remove particle after animation
    setTimeout(() => {
        if (particle.parentNode) {
            particle.remove();
            createParticle(container);
        }
    }, duration * 1000);
}

function setupCardEffects() {
    const cards = document.querySelectorAll('.glass-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px) scale(1.02)';
            card.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 255, 224, 0.2)';
            card.style.borderColor = 'rgba(0, 255, 224, 0.6)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
            card.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)';
            card.style.borderColor = 'rgba(0, 255, 224, 0.2)';
        });
    });
}

function setupNavbarEffects() {
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        const scrolled = window.pageYOffset;
        
        if (navbar) {
            // Get current theme color from CSS custom property or default to cyan
            const currentTheme = getComputedStyle(document.documentElement).getPropertyValue('--theme-primary') || '#00ffe0';
            
            // Change background opacity based on scroll
            if (scrolled > 100) {
                navbar.style.background = 'rgba(10, 10, 10, 0.95)';
                navbar.style.backdropFilter = 'blur(20px)';
                navbar.style.borderBottom = `1px solid ${currentTheme}66`;
            } else {
                navbar.style.background = 'rgba(26, 26, 26, 0.9)';
                navbar.style.backdropFilter = 'blur(10px)';
                navbar.style.borderBottom = `1px solid ${currentTheme}33`;
            }
            
            // Hide/show navbar on scroll
            if (scrolled > lastScrollTop && scrolled > 200) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
        }
        
        lastScrollTop = scrolled;
    });
}

// Make functions globally available for onclick handlers
window.toggleTodo = toggleTodo;
window.deleteTodo = deleteTodo;