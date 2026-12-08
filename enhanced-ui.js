/**
 * Enhanced UI - Smooth Interactions & Micro-animations
 * Provides glassmorphism effects, button ripples, toast notifications,
 * and smooth focus animations
 */

// ═══════════════════════════════════════════════════════════
// TOAST NOTIFICATION SYSTEM
// ═══════════════════════════════════════════════════════════

class ToastManager {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // Create toast container if it doesn't exist
        if (!document.querySelector('.toast-container')) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.querySelector('.toast-container');
        }
    }

    show(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        // Icon based on type
        const icons = {
            success: '✓',
            error: '✕',
            info: 'ℹ',
            warning: '⚠'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
        `;
        
        this.container.appendChild(toast);
        
        // Auto-hide after duration
        setTimeout(() => {
            this.hide(toast);
        }, duration);
        
        return toast;
    }

    hide(toast) {
        toast.classList.add('hiding');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    }
}

// Global toast instance
window.toast = new ToastManager();

// ═══════════════════════════════════════════════════════════
// BUTTON RIPPLE EFFECT
// ═══════════════════════════════════════════════════════════

function createRipple(event) {
    const button = event.currentTarget;
    
    // Don't add ripple to disabled buttons
    if (button.disabled) return;
    
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    
    button.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ═══════════════════════════════════════════════════════════
// SMOOTH SCROLL BEHAVIOR
// ═══════════════════════════════════════════════════════════

function initSmoothScroll() {
    // Apply smooth scrolling to file list
    const fileList = document.getElementById('file-list');
    if (fileList) {
        fileList.style.scrollBehavior = 'smooth';
    }
    
    // Apply smooth scrolling to sidebar
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.style.scrollBehavior = 'smooth';
    }
}

// ═══════════════════════════════════════════════════════════
// INPUT FOCUS ANIMATIONS
// ═══════════════════════════════════════════════════════════

function enhanceInputFocus() {
    const inputs = document.querySelectorAll('.s-input, .s-select');
    
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        });
        
        input.addEventListener('blur', function() {
            this.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });
}

// ═══════════════════════════════════════════════════════════
// DROP ZONE VISUAL FEEDBACK
// ═══════════════════════════════════════════════════════════

function enhanceDropZone() {
    const mainArea = document.getElementById('main-area');
    const dropZone = document.getElementById('drop-zone');
    
    if (!mainArea || !dropZone) return;
    
    let dragCounter = 0;
    
    // Dragenter - show drop zone
    mainArea.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dragCounter++;
        if (dragCounter === 1) {
            dropZone.classList.add('active');
        }
    });
    
    // Dragover - add highlight effect
    mainArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (!dropZone.classList.contains('drag-over')) {
            dropZone.classList.add('drag-over');
        }
    });
    
    // Dragleave - remove highlight
    mainArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dragCounter--;
        if (dragCounter === 0) {
            dropZone.classList.remove('active');
            dropZone.classList.remove('drag-over');
        }
    });
    
    // Drop - hide drop zone
    mainArea.addEventListener('drop', (e) => {
        e.preventDefault();
        dragCounter = 0;
        dropZone.classList.remove('active');
        dropZone.classList.remove('drag-over');
    });
}

// ═══════════════════════════════════════════════════════════
// BUTTON LOADING SPINNER
// ═══════════════════════════════════════════════════════════

function showButtonLoading(button) {
    if (!button) return;
    
    button.dataset.originalText = button.textContent;
    button.classList.add('loading');
    button.disabled = true;
    button.style.position = 'relative';
    button.style.color = 'transparent';
}

function hideButtonLoading(button) {
    if (!button) return;
    
    button.classList.remove('loading');
    button.disabled = false;
    button.style.color = '';
    
    if (button.dataset.originalText) {
        button.textContent = button.dataset.originalText;
        delete button.dataset.originalText;
    }
}

// ═══════════════════════════════════════════════════════════
// FILE ITEM ANIMATIONS
// ═══════════════════════════════════════════════════════════

function animateFileItemAdd(fileItem) {
    if (!fileItem) return;
    
    // Initial state
    fileItem.style.opacity = '0';
    fileItem.style.transform = 'translateX(-20px) scale(0.95)';
    
    // Trigger animation
    requestAnimationFrame(() => {
        fileItem.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        fileItem.style.opacity = '1';
        fileItem.style.transform = 'translateX(0) scale(1)';
    });
}

function animateFileItemRemove(fileItem, callback) {
    if (!fileItem) return;
    
    fileItem.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    fileItem.style.opacity = '0';
    fileItem.style.transform = 'translateX(20px) scale(0.95)';
    
    setTimeout(() => {
        if (callback) callback();
    }, 300);
}

// ═══════════════════════════════════════════════════════════
// CHECKBOX ANIMATION ENHANCEMENT
// ═══════════════════════════════════════════════════════════

function enhanceCheckboxes() {
    // Add animation to checkboxes when they change
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                const checkboxes = document.querySelectorAll('.file-check');
                checkboxes.forEach(checkbox => {
                    if (!checkbox.dataset.enhanced) {
                        checkbox.addEventListener('change', function() {
                            if (this.checked) {
                                this.style.animation = 'checkboxPop 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                                setTimeout(() => {
                                    this.style.animation = '';
                                }, 300);
                            }
                        });
                        checkbox.dataset.enhanced = 'true';
                    }
                });
            }
        });
    });
    
    const fileList = document.getElementById('file-list');
    if (fileList) {
        observer.observe(fileList, { childList: true, subtree: true });
    }
}

// ═══════════════════════════════════════════════════════════
// STATUS BAR ANIMATIONS
// ═══════════════════════════════════════════════════════════

function animateStatusUpdate(statusElement, type = 'info') {
    if (!statusElement) return;
    
    // Remove existing animation classes
    statusElement.classList.remove('success', 'error');
    
    // Add new animation class
    if (type === 'success' || type === 'error') {
        statusElement.classList.add(type);
        
        // Remove class after animation
        setTimeout(() => {
            statusElement.classList.remove(type);
        }, 500);
    }
}

// ═══════════════════════════════════════════════════════════
// BUTTON HOVER SOUND FEEDBACK (Optional)
// ═══════════════════════════════════════════════════════════

function addButtonHoverEffects() {
    const buttons = document.querySelectorAll('button, .s-btn');
    
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            if (!this.disabled) {
                this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
            }
        });
    });
}

// ═══════════════════════════════════════════════════════════
// OBSERVER FOR DYNAMIC CONTENT
// ═══════════════════════════════════════════════════════════

function observeFileList() {
    const fileList = document.getElementById('file-list');
    if (!fileList) return;
    
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains('file-item')) {
                        // Animate new file items
                        animateFileItemAdd(node);
                        
                        // Add ripple effect to remove buttons
                        const removeBtn = node.querySelector('.file-remove');
                        if (removeBtn) {
                            removeBtn.addEventListener('click', createRipple);
                        }
                        
                        // Add ripple to reorder buttons
                        const reorderButtons = node.querySelectorAll('.file-reorder button');
                        reorderButtons.forEach(btn => {
                            btn.addEventListener('click', createRipple);
                        });
                    }
                });
            }
        });
    });
    
    observer.observe(fileList, { childList: true, subtree: true });
}

// ═══════════════════════════════════════════════════════════
// MOBILE MENU FUNCTIONALITY
// ═══════════════════════════════════════════════════════════

function initMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('mobile-overlay');
    
    if (!menuToggle || !sidebar || !overlay) return;
    
    // Toggle menu on button click
    menuToggle.addEventListener('click', () => {
        const isOpen = sidebar.classList.contains('mobile-open');
        
        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });
    
    // Close menu when overlay is clicked
    overlay.addEventListener('click', () => {
        closeMobileMenu();
    });
    
    // Close menu when clicking sidebar buttons (for better UX)
    const sidebarButtons = sidebar.querySelectorAll('button');
    sidebarButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Delay closing to allow button action to complete
            setTimeout(() => {
                if (window.innerWidth <= 768) {
                    closeMobileMenu();
                }
            }, 150);
        });
    });
    
    // Close menu on window resize if it goes above mobile breakpoint
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth > 768) {
                closeMobileMenu();
            }
        }, 150);
    });
    
    // Prevent body scroll when menu is open
    function preventBodyScroll(prevent) {
        if (prevent) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
    
    function openMobileMenu() {
        sidebar.classList.add('mobile-open');
        overlay.classList.add('active');
        menuToggle.classList.add('active');
        preventBodyScroll(true);
    }
    
    function closeMobileMenu() {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('active');
        menuToggle.classList.remove('active');
        preventBodyScroll(false);
    }
    
    // Handle escape key to close menu
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar.classList.contains('mobile-open')) {
            closeMobileMenu();
        }
    });
}

// ═══════════════════════════════════════════════════════════
// INITIALIZE ALL ENHANCEMENTS
// ═══════════════════════════════════════════════════════════

function initEnhancedUI() {
    console.log('🎨 Initializing Enhanced UI...');
    
    // Initialize smooth scroll
    initSmoothScroll();
    
    // Enhance input focus animations
    enhanceInputFocus();
    
    // Enhance drop zone
    enhanceDropZone();
    
    // Enhance checkboxes
    enhanceCheckboxes();
    
    // Add button hover effects
    addButtonHoverEffects();
    
    // Observe file list for dynamic content
    observeFileList();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Add ripple effect to all existing buttons
    const buttons = document.querySelectorAll('button, .s-btn');
    buttons.forEach(button => {
        button.addEventListener('click', createRipple);
    });
    
    console.log('✨ Enhanced UI initialized successfully!');
}

// ═══════════════════════════════════════════════════════════
// EXPOSE PUBLIC API
// ═══════════════════════════════════════════════════════════

window.enhancedUI = {
    toast: window.toast,
    showButtonLoading,
    hideButtonLoading,
    animateFileItemAdd,
    animateFileItemRemove,
    animateStatusUpdate,
    createRipple
};

// ═══════════════════════════════════════════════════════════
// AUTO-INITIALIZE ON DOM READY
// ═══════════════════════════════════════════════════════════

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEnhancedUI);
} else {
    initEnhancedUI();
}

// ═══════════════════════════════════════════════════════════
// INTEGRATION HELPERS FOR EXISTING APP.JS
// ═══════════════════════════════════════════════════════════

/**
 * Hook into existing app operations
 * These functions can be called from app.js to trigger UI enhancements
 */

// Listen for status updates
const statusElement = document.getElementById('status');
if (statusElement) {
    const statusObserver = new MutationObserver(() => {
        const text = statusElement.textContent.toLowerCase();
        
        if (text.includes('success') || text.includes('copied') || text.includes('merged')) {
            animateStatusUpdate(statusElement, 'success');
        } else if (text.includes('error') || text.includes('failed')) {
            animateStatusUpdate(statusElement, 'error');
        }
    });
    
    statusObserver.observe(statusElement, { childList: true, characterData: true, subtree: true });
}

// ═══════════════════════════════════════════════════════════
// PERFORMANCE OPTIMIZATION
// ═══════════════════════════════════════════════════════════

// Debounce function for performance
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

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Export utilities
window.enhancedUI.debounce = debounce;
window.enhancedUI.throttle = throttle;
