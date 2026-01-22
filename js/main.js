// ================= GLOBAL VARIABLES =================
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let countdownInterval = null;

// ================= DOM CONTENT LOADED =================
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// ================= INITIALIZE APP =================
function initializeApp() {
    updateCartCount();
    renderCart();
    initializeCountdownTimer();
    initializeEventListeners();
    initializeProductCards();
}

// ================= EVENT LISTENERS =================
function initializeEventListeners() {
    // Search functionality
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }

    // Cart functionality
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const overlay = document.getElementById('overlay');
    
    if (cartBtn) {
        cartBtn.addEventListener('click', toggleCart);
    }
    
    if (cartClose) {
        cartClose.addEventListener('click', toggleCart);
    }
    
    if (overlay) {
        overlay.addEventListener('click', toggleCart);
    }

    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubmit);
    }

    // Quote form
    const quoteForm = document.querySelector('.quote-form');
    if (quoteForm) {
        quoteForm.addEventListener('submit', handleQuoteSubmit);
    }

    // Category items
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach(item => {
        item.addEventListener('click', function() {
            categoryItems.forEach(cat => cat.classList.remove('active'));
            this.classList.add('active');
            filterProducts(this.dataset.category);
        });
    });

    // Nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            navLinks.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// ================= SEARCH FUNCTIONALITY =================
function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const categorySelect = document.getElementById('categorySelect');
    const searchTerm = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;

    if (!searchTerm) {
        alert('Please enter a search term');
        return;
    }

    // Filter products based on search
    const productCards = document.querySelectorAll('.product-card');
    let found = false;

    productCards.forEach(card => {
        const productName = card.querySelector('h3')?.textContent.toLowerCase() || '';
        const productCategory = card.dataset.productId || '';

        if (productName.includes(searchTerm) && (category === 'all' || productCategory === category)) {
            card.style.display = 'block';
            found = true;
            // Scroll to first found product
            if (!found) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else {
            card.style.display = 'none';
        }
    });

    if (!found) {
        alert('No products found matching your search');
    }
}

// ================= COUNTDOWN TIMER =================
function initializeCountdownTimer() {
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    // Set target date (4 days from now)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 4);
    targetDate.setHours(13, 34, 56, 0);

    function updateTimer() {
        const now = new Date().getTime();
        const distance = targetDate.getTime() - now;

        if (distance < 0) {
            // Reset timer
            targetDate.setDate(targetDate.getDate() + 4);
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
        secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    countdownInterval = setInterval(updateTimer, 1000);
}

// ================= CART FUNCTIONALITY =================
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    
    if (cartSidebar && overlay) {
        cartSidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.style.overflow = cartSidebar.classList.contains('active') ? 'hidden' : '';
    }
}

function addToCartFunction(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += product.quantity || 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: product.quantity || 1,
            image: product.image || 'https://via.placeholder.com/150'
        });
    }
    
    saveCart();
    updateCartCount();
    renderCart();
    showNotification('Product added to cart!');
    
    // Open cart sidebar
    if (!document.getElementById('cartSidebar').classList.contains('active')) {
        toggleCart();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
    showNotification('Product removed from cart');
}

function updateCartQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            saveCart();
            renderCart();
            updateCartCount();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountEl = document.querySelector('.cart-count');
    if (cartCountEl) {
        cartCountEl.textContent = cartCount;
        cartCountEl.style.display = cartCount > 0 ? 'flex' : 'none';
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Your cart is empty</p>';
        updateCartTotal();
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button onclick="updateCartQuantity('${item.id}', ${item.quantity - 1})" style="background: #f3f4f6; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartQuantity('${item.id}', ${item.quantity + 1})" style="background: #f3f4f6; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');

    updateCartTotal();
}

function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartTotalEl = document.getElementById('cartTotal');
    if (cartTotalEl) {
        cartTotalEl.textContent = total.toFixed(2);
    }
}

// ================= PRODUCT CARDS =================
function initializeProductCards() {
    const addToCartButtons = document.querySelectorAll('.btn-add-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const productCard = this.closest('.product-card');
            if (productCard) {
                const productId = productCard.dataset.productId;
                const productName = productCard.querySelector('h3')?.textContent || 'Product';
                const productPrice = parseFloat(productCard.querySelector('.product-price')?.textContent.replace('$', '') || productCard.querySelector('.product-price')?.textContent.match(/\d+\.?\d*/)?.[0] || '0');
                const productImage = productCard.querySelector('img')?.src || 'https://via.placeholder.com/150';

                addToCartFunction({
                    id: productId,
                    name: productName,
                    price: productPrice,
                    quantity: 1,
                    image: productImage
                });
            }
        });
    });

    // Quick view buttons
    const quickViewButtons = document.querySelectorAll('.btn-quick-view');
    quickViewButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const productCard = this.closest('.product-card');
            if (productCard) {
                const productId = productCard.dataset.productId;
                // Navigate to product details page
                window.location.href = `product-details.html?id=${productId}`;
            }
        });
    });

    // Product card click - navigate to details
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't navigate if clicking on buttons
            if (e.target.closest('button')) return;
            
            const productId = this.dataset.productId;
            if (productId) {
                window.location.href = `product-details.html?id=${productId}`;
            }
        });
    });
}

// ================= FILTER PRODUCTS =================
function filterProducts(category) {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// ================= FORM HANDLERS =================
function handleNewsletterSubmit(e) {
    e.preventDefault();
    const emailInput = document.getElementById('newsletterEmail');
    const email = emailInput.value.trim();

    if (!email || !isValidEmail(email)) {
        alert('Please enter a valid email address');
        return;
    }

    // Simulate API call
    showNotification('Thank you for subscribing!');
    emailInput.value = '';
}

function handleQuoteSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const item = formData.get('item') || e.target.querySelector('input[type="text"]').value;
    const details = formData.get('details') || e.target.querySelector('textarea').value;
    const quantity = formData.get('quantity') || e.target.querySelector('input[type="number"]').value;

    if (!item || !quantity) {
        alert('Please fill in all required fields');
        return;
    }

    showNotification('Quote request sent successfully!');
    e.target.reset();
}

// ================= UTILITY FUNCTIONS =================
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ================= DEAL CARDS =================
document.addEventListener('DOMContentLoaded', function() {
    const dealCards = document.querySelectorAll('.deal-card');
    dealCards.forEach(card => {
        card.addEventListener('click', function() {
            const product = this.dataset.product;
            // Filter or navigate based on deal
            showNotification(`Viewing deals for ${product}`);
        });
    });
});

// ================= SMOOTH SCROLL =================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// ================= VIEW TOGGLE FUNCTIONALITY =================
function initializeViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    const productsGrid = document.querySelector('.products-grid-list');
    
    if (!viewButtons.length || !productsGrid) return;
    
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const view = this.dataset.view;
            
            // Update active state
            viewButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Toggle view
            if (view === 'grid') {
                productsGrid.classList.add('grid-view');
                productsGrid.classList.remove('list-view');
            } else {
                productsGrid.classList.remove('grid-view');
                productsGrid.classList.add('list-view');
            }
        });
    });
}

// ================= FILTER FUNCTIONALITY =================
function initializeFilters() {
    const filterCheckboxes = document.querySelectorAll('.filter-item input[type="checkbox"]');
    const filterRadios = document.querySelectorAll('.filter-item input[type="radio"]');
    const removeFilterButtons = document.querySelectorAll('.remove-filter');
    const clearFiltersBtn = document.querySelector('.clear-filters');
    
    // Checkbox filters
    filterCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            applyFilters();
        });
    });
    
    // Radio filters
    filterRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            applyFilters();
        });
    });
    
    // Remove filter tags
    removeFilterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filterTag = this.closest('.filter-tag');
            if (filterTag) {
                filterTag.remove();
                applyFilters();
            }
        });
    });
    
    // Clear all filters
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function(e) {
            e.preventDefault();
            filterCheckboxes.forEach(cb => cb.checked = false);
            filterRadios.forEach(radio => {
                if (radio.value === 'any') radio.checked = true;
                else radio.checked = false;
            });
            document.querySelectorAll('.filter-tag').forEach(tag => tag.remove());
            applyFilters();
        });
    }
}

function applyFilters() {
    // This would filter products based on selected filters
    // For now, just show a notification
    const activeFilters = document.querySelectorAll('.filter-tag');
    if (activeFilters.length > 0) {
        console.log('Filters applied:', activeFilters.length);
    }
}

// ================= ENHANCED HEADER FUNCTIONALITY =================
function initializeHeaderEnhancements() {
    // Mobile menu toggle (if needed)
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            document.body.classList.toggle('mobile-menu-open');
        });
    }
    
    // Profile dropdown
    const profileBtn = document.getElementById('profileBtn');
    if (profileBtn) {
        profileBtn.addEventListener('click', function() {
            // Show profile menu or redirect
            console.log('Profile clicked');
        });
    }
    
    // Message dropdown
    const messageBtn = document.getElementById('messageBtn');
    if (messageBtn) {
        messageBtn.addEventListener('click', function() {
            // Show messages
            console.log('Messages clicked');
        });
    }
    
    // Orders
    const ordersBtn = document.getElementById('ordersBtn');
    if (ordersBtn) {
        ordersBtn.addEventListener('click', function() {
            // Show orders
            console.log('Orders clicked');
        });
    }
}

// ================= WISHLIST FUNCTIONALITY =================
function initializeWishlist() {
    const wishlistButtons = document.querySelectorAll('.wishlist-btn-grid, .wishlist-btn');
    
    wishlistButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const icon = this.querySelector('i');
            if (icon.classList.contains('far')) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                this.style.color = 'var(--danger-color)';
                showNotification('Added to wishlist!');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                this.style.color = '';
                showNotification('Removed from wishlist');
            }
        });
    });
}

// ================= ENHANCED PRODUCT CARD INTERACTIONS =================
function enhanceProductCards() {
    const productCards = document.querySelectorAll('.product-card, .product-card-grid');
    
    productCards.forEach(card => {
        // Add hover effect for quick actions
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// ================= INITIALIZE ALL ENHANCEMENTS =================
document.addEventListener('DOMContentLoaded', function() {
    initializeViewToggle();
    initializeFilters();
    initializeHeaderEnhancements();
    initializeWishlist();
    enhanceProductCards();
});

// ================= EXPORT FOR PRODUCT DETAILS PAGE =================
if (typeof window !== 'undefined') {
    window.addToCartFunction = addToCartFunction;
    window.updateCartQuantity = updateCartQuantity;
    window.removeFromCart = removeFromCart;
}

console.log('Ecommerce UI loaded successfully');
