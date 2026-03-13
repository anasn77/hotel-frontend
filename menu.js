// Cart functionality
let cart = [];
let cartTotal = 0;

// Cart management functions
function addToCart(name, price) {
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        // If item exists, increase quantity
        existingItem.quantity = (existingItem.quantity || 1) + 1;
    } else {
        // If item doesn't exist, add new item with quantity 1
        cart.push({ name, price, quantity: 1 });
    }
    
    cartTotal += price;
    updateCart();
    showNotification(`${name} added to cart!`);
}

function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotalElement = document.getElementById('cartTotal');

    cartItems.innerHTML = '';
    cart.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h6 class="mb-0">
                        ${item.quantity > 1 ? `${item.quantity}x ` : ''}${item.name}
                    </h6>
                    <small class="text-muted">
                        $${item.price.toFixed(2)} each
                        ${item.quantity > 1 ? ` (Total: $${(item.price * item.quantity).toFixed(2)})` : ''}
                    </small>
                </div>
                <div class="d-flex align-items-center">
                    <button class="btn btn-sm btn-outline-secondary me-2" onclick="decreaseQuantity(${index})">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="mx-2">${item.quantity}</span>
                    <button class="btn btn-sm btn-outline-secondary me-2" onclick="increaseQuantity(${index})">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="removeFromCart(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        cartItems.appendChild(itemElement);
    });

    // Update cart count to show total items (including quantities)
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    cartCount.textContent = totalItems;
    cartTotalElement.textContent = cartTotal.toFixed(2);
}

function increaseQuantity(index) {
    cart[index].quantity = (cart[index].quantity || 1) + 1;
    cartTotal += cart[index].price;
    updateCart();
}

function decreaseQuantity(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
        cartTotal -= cart[index].price;
        updateCart();
    } else {
        removeFromCart(index);
    }
}

function removeFromCart(index) {
    cartTotal -= cart[index].price * (cart[index].quantity || 1);
    cart.splice(index, 1);
    updateCart();
}

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Order placement
function placeOrder() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'warning');
        return;
    }

    const roomNumber = document.getElementById('roomNumber').value.trim();
    if (!roomNumber) {
        showNotification('Please enter your room number!', 'warning');
        return;
    }

    const deliveryTime = document.getElementById('deliveryTime').value;
    if (!deliveryTime) {
        showNotification('Please select a delivery time!', 'warning');
        return;
    }

    const specialInstructions = document.getElementById('specialInstructions').value.trim();

    // Create form data
    const formData = new FormData();
    formData.append('room-number', roomNumber);
    formData.append('food-items', JSON.stringify(cart));
    formData.append('special-requests', specialInstructions);
    formData.append('delivery-time', deliveryTime);

    // Send order to server
    fetch('../back-end/order_food.php', {
        method: 'POST',
        body: formData
    })
    .then(async response => {
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Server returned non-JSON response');
        }
        return response.json();
    })
    .then(result => {
        if (result.success) {
            showNotification(result.message);
            cart = [];
            cartTotal = 0;
            updateCart();
            // Clear form fields
            document.getElementById('roomNumber').value = '';
            document.getElementById('deliveryTime').value = '';
            document.getElementById('specialInstructions').value = '';
            // Close modal using Bootstrap 5 method
            const cartModal = document.getElementById('cartModal');
            const modal = bootstrap.Modal.getInstance(cartModal);
            if (modal) {
                modal.hide();
            }
        } else {
            throw new Error(result.message || 'Order placement failed');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification(error.message || 'Error placing order. Please try again.', 'error');
    });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // --- Add search bar above menu sections ---
    const searchContainer = document.createElement('div');
    searchContainer.className = 'container mt-4';
    searchContainer.innerHTML = `
        <div class="row">
            <div class="col-12">
                <input type="text" id="menuSearch" class="form-control" placeholder="Search for a menu item...">
            </div>
        </div>
    `;
    // Insert search bar before the first menu section
    const firstMenuSection = document.querySelector('.menu-section');
    if (firstMenuSection) {
        firstMenuSection.parentNode.insertBefore(searchContainer, firstMenuSection);
    }

    // --- Add search results container (hidden by default) ---
    let searchResults = document.getElementById('searchResults');
    if (!searchResults) {
        searchResults = document.createElement('div');
        searchResults.id = 'searchResults';
        searchResults.className = 'row';
        searchResults.style.display = 'none';
        searchContainer.parentNode.insertBefore(searchResults, searchContainer.nextSibling);
    }

    // Instead, use navbar section names as filter buttons

    // Get navbar section links (assuming they have IDs or data attributes matching menu-section IDs)
    const navbarLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const menuSections = document.querySelectorAll('.menu-section');

    navbarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navbarLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            let filter = this.getAttribute('data-filter') || this.textContent.trim().toLowerCase().replace(/ /g, '-');
            menuSections.forEach(section => {
                if (section.id === filter) {
                    section.style.display = 'block';
                } else {
                    section.style.display = 'none';
                }
            });
            // Clear search when switching section
            document.getElementById('menuSearch').value = '';
            // Show all items in the selected section
            menuSections.forEach(section => {
                if (section.id === filter) {
                    section.querySelectorAll('.menu-item').forEach(item => item.style.display = '');
                }
            });
            // Hide search results if visible
            searchResults.style.display = 'none';
        });
    });

    // Show all sections at first
    menuSections.forEach(section => section.style.display = 'block');

    // --- Search functionality ---
    const searchInput = document.getElementById('menuSearch');
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.trim().toLowerCase();
        if (searchTerm) {
            // Hide all menu sections
            menuSections.forEach(section => section.style.display = 'none');
            // Show search results container
            searchResults.style.display = 'flex';
            searchResults.innerHTML = '';
            // Find all matching menu items
            const allMenuItems = document.querySelectorAll('.menu-item');
            let found = false;
            allMenuItems.forEach(item => {
                const title = item.querySelector('.card-title').textContent.toLowerCase();
                if (title.includes(searchTerm)) {
                    // Clone the card's parent .col-md-4 for correct layout
                    const col = item.closest('.col-md-4');
                    if (col) {
                        searchResults.appendChild(col.cloneNode(true));
                        found = true;
                    }
                }
            });
            if (!found) {
                searchResults.innerHTML = '<div class="col-12"><p class="text-center text-muted mt-4">No items found.</p></div>';
            }
        } else {
            // Restore normal menu
            menuSections.forEach(section => section.style.display = 'block');
            searchResults.style.display = 'none';
        }
    });

    // Initialize cart modal
    const cartModalElement = document.getElementById('cartModal');
    if (cartModalElement) {
        cartModalElement.addEventListener('show.bs.modal', function () {
            updateCart();
        });
    }

    // Handle dynamically added admin items' Add to Cart buttons
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('add-to-cart')) {
            // Find the card body
            const cardBody = event.target.closest('.card-body');
            if (cardBody) {
                const name = cardBody.querySelector('.card-title').textContent.trim();
                // Try to get price from .card-text or .price
                let priceText = cardBody.querySelector('.card-text')?.textContent || '';
                let price = 0;
                // Try to extract price from text like "$20.00"
                const match = priceText.match(/\$([0-9]+(\.[0-9]{1,2})?)/);
                if (match) {
                    price = parseFloat(match[1]);
                } else {
                    // Try to get from .price span
                    const priceSpan = cardBody.querySelector('.price');
                    if (priceSpan) {
                        price = parseFloat(priceSpan.textContent.replace('$', ''));
                    }
                }
                if (name && price) {
                    addToCart(name, price);
                } else {
                    showNotification('Could not add item to cart. Missing name or price.', 'error');
                }
            }
        }
    });
}); 