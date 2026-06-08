searchform=document.querySelector('.search-form');

document.querySelector('#search-btn').onclick=()=>{
    searchform.classList.toggle('active');
}
let loginForm = document.querySelector('.login-form-container');
document.querySelector('#login-btn').onclick=()=>{
    loginForm.classList.toggle('active');
}
document.querySelector('#close-login-form').onclick=()=>{
    loginForm.classList.remove('active');
}

const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authModeInput = document.getElementById('auth-mode');
const authSubmitBtn = document.getElementById('auth-submit');
const authMessage = document.getElementById('auth-message');
const toggleAuthLink = document.getElementById('toggle-auth');
const userInfo = document.getElementById('user-info');
const userEmailDisplay = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');
const loginBtn = document.getElementById('login-btn');

function showAuthMode(mode) {
    if (!authModeInput || !authTitle || !authSubmitBtn || !toggleAuthLink) return;
    authModeInput.value = mode;
    if (mode === 'register') {
        authTitle.innerText = 'register';
        authSubmitBtn.value = 'create account';
        toggleAuthLink.innerText = 'already have an account? sign in';
    } else {
        authTitle.innerText = 'sign in';
        authSubmitBtn.value = 'sign in';
        toggleAuthLink.innerText = 'create one';
    }
    if (authMessage) authMessage.innerText = '';
}

if (toggleAuthLink) {
    toggleAuthLink.addEventListener('click', e => {
        e.preventDefault();
        showAuthMode(authModeInput.value === 'login' ? 'register' : 'login');
    });
}

if (authForm) {
    authForm.addEventListener('submit', async e => {
        e.preventDefault();
        const mode = authModeInput.value || 'login';
        const email = authForm.email.value.trim();
        const password = authForm.password.value.trim();

        if (!email || !password) {
            if (authMessage) {
                authMessage.innerText = 'Please enter both email and password.';
                authMessage.style.color = '#ff0000';
            }
            return;
        }

        try {
            const response = await fetch(`/api/${mode}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (authMessage) {
                authMessage.innerText = data.message || 'Unexpected response.';
                authMessage.style.color = data.success ? 'var(--green)' : '#ff0000';
            }
            if (data.success) {
            if (mode === 'login') {
                setLoggedInUser({ email });
                setTimeout(() => {
                    loginForm.classList.remove('active');
                    if (authMessage) authMessage.innerText = '';
                }, 1200);
            } else if (mode === 'register') {
                showAuthMode('login');
            }
        }
        } catch (error) {
            if (authMessage) {
                authMessage.innerText = 'Unable to reach server. Please try again.';
                authMessage.style.color = '#ff0000';
            }
        }
    });
}

function setLoggedInUser(user) {
    if (user && user.email) {
        localStorage.setItem('bookupUser', JSON.stringify(user));
        if (userInfo) userInfo.classList.add('active');
        if (userEmailDisplay) userEmailDisplay.innerText = user.email;
        if (loginBtn) loginBtn.style.display = 'none';
    } else {
        localStorage.removeItem('bookupUser');
        if (userInfo) userInfo.classList.remove('active');
        if (userEmailDisplay) userEmailDisplay.innerText = '';
        if (loginBtn) loginBtn.style.display = 'block';
    }
}

function loadLoggedInUser() {
    const stored = localStorage.getItem('bookupUser');
    if (!stored) return;
    try {
        const user = JSON.parse(stored);
        if (user && user.email) {
            setLoggedInUser(user);
        }
    } catch (error) {
        localStorage.removeItem('bookupUser');
    }
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        setLoggedInUser(null);
    });
}

loadLoggedInUser();

window.onscroll=()=>{
    searchform.classList.remove('active');
    
    if(window.scrollY > 80){
        document.querySelector('.header .header-2').classList.add('active');
    } else {
        document.querySelector('.header .header-2').classList.remove('active');
    }
};

    var swiper = new Swiper(".book-slider", {
        loop: true,
        centeredSlides: true,  
            autoplay: {
            delay: 9500,
            disableOnInteraction: false,
        },
      breakpoints: {
        0: {
          slidesPerView: 1,
        },
        768: {
          slidesPerView: 2,
        },
        1024: {
          slidesPerView: 3,
        },
      },
    });

    var featuredSwiper = new Swiper(".featured-slider", {
        loop: false,
        centeredSlides: true,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        spaceBetween: 20,
        navigation: {
            nextEl: ".featured-slider .swiper-button-next",
            prevEl: ".featured-slider .swiper-button-prev",
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            768: {
                slidesPerView: 1,
            },
            1024: {
                slidesPerView: 2,
            },
        },
    });


    var swiper = new Swiper(".arrivals-slider", {
        spaceBetween: 10,
        loop: true,
        centeredSlides: true,
        autoplay: {
            delay: 9500,
            disableOnInteraction: false,
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },  
            768: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 3,
            },
        },
    });

const CART_KEY = 'bookupCart';
const WISHLIST_KEY = 'bookupWishlist';

const cartPanel = document.getElementById('cart-panel');
const wishlistPanel = document.getElementById('wishlist-panel');
const overlay = document.getElementById('panel-overlay');
const cartCountEl = document.getElementById('cart-count');
const wishlistCountEl = document.getElementById('wishlist-count');
const cartItemsContainer = document.querySelector('.cart-items');
const wishlistItemsContainer = document.querySelector('.wishlist-items');
const cartTotalEl = document.querySelector('.cart-total');
const cartEmpty = document.querySelector('.cart-empty');
const wishlistEmpty = document.querySelector('.wishlist-empty');

let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];

function saveState() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
}

function formatMoney(value) {
    return '$' + value.toFixed(2);
}

function getProductCard(element) {
    const box = element.closest('.box');
    if (!box) return null;
    const nameEl = box.querySelector('h3');
    if (!nameEl) return null;
    const name = nameEl.innerText.trim();
    const priceText = box.querySelector('.price')?.innerText || '0';
    const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
    const image = box.querySelector('img')?.src || '';
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return { id, name, price, image, quantity: 1 };
}

function updateCounters() {
    cartCountEl.innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
    wishlistCountEl.innerText = wishlist.length;
}

function renderCart() {
    cartItemsContainer.innerHTML = '';
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartTotalEl.innerText = formatMoney(0);
        return;
    }
    cartEmpty.style.display = 'none';
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.dataset.id = item.id;
        cartItem.innerHTML = `
            <div class="cart-thumb">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-details">
                <h4>${item.name}</h4>
                <span>${formatMoney(item.price)}</span>
                <div class="quantity-controls">
                    <button class="qty-btn decrease" data-action="decrease">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn increase" data-action="increase">+</button>
                </div>
            </div>
            <button class="remove-item" data-action="remove">remove</button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    cartTotalEl.innerText = formatMoney(total);
}

function renderWishlist() {
    wishlistItemsContainer.innerHTML = '';
    if (wishlist.length === 0) {
        wishlistEmpty.style.display = 'block';
        return;
    }
    wishlistEmpty.style.display = 'none';
    wishlist.forEach(item => {
        const wishItem = document.createElement('div');
        wishItem.className = 'wishlist-item';
        wishItem.dataset.id = item.id;
        wishItem.innerHTML = `
            <div class="wishlist-thumb">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="wishlist-details">
                <h4>${item.name}</h4>
                <span>${formatMoney(item.price)}</span>
                <div class="wishlist-actions">
                    <button class="btn move-to-cart">move to cart</button>
                    <button class="btn remove-wishlist">remove</button>
                </div>
            </div>
        `;
        wishlistItemsContainer.appendChild(wishItem);
    });
}

function openPanel(panel) {
    panel.classList.add('active');
    overlay.classList.add('active');
}

function closePanels() {
    cartPanel.classList.remove('active');
    wishlistPanel.classList.remove('active');
    overlay.classList.remove('active');
}

function addToCart(product) {
    if (!product) return;
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product });
    }
    saveState();
    updateCounters();
    renderCart();
}

function addToWishlist(product) {
    if (!product) return;
    const exists = wishlist.some(item => item.id === product.id);
    if (exists) return;
    wishlist.push({ ...product });
    saveState();
    updateCounters();
    renderWishlist();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveState();
    updateCounters();
    renderCart();
}

function removeFromWishlist(id) {
    wishlist = wishlist.filter(item => item.id !== id);
    saveState();
    updateCounters();
    renderWishlist();
}

function changeQuantity(id, delta) {
    const item = cart.find(item => item.id === id);
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    saveState();
    updateCounters();
    renderCart();
}

function moveWishlistToCart(id) {
    const item = wishlist.find(item => item.id === id);
    if (!item) return;
    addToCart(item);
    removeFromWishlist(id);
}

document.body.addEventListener('click', e => {
    const target = e.target.closest('a, button');
    if (!target) return;

    if (target.matches('#cart-btn')) {
        e.preventDefault();
        renderCart();
        openPanel(cartPanel);
        return;
    }

    if (target.matches('#wishlist-btn')) {
        e.preventDefault();
        renderWishlist();
        openPanel(wishlistPanel);
        return;
    }

    if (target.dataset.close) {
        e.preventDefault();
        closePanels();
        return;
    }

    if (target === overlay) {
        closePanels();
        return;
    }

    const box = target.closest('.box');
    if (box && target.classList.contains('fa-shopping-cart')) {
        e.preventDefault();
        addToCart(getProductCard(target));
        return;
    }

    if (box && target.classList.contains('fa-heart')) {
        e.preventDefault();
        addToWishlist(getProductCard(target));
        return;
    }

    if (box && target.matches('.btn') && target.innerText.toLowerCase().includes('add to cart')) {
        e.preventDefault();
        addToCart(getProductCard(target));
        return;
    }

    if (target.dataset.action === 'remove' && target.closest('.cart-item')) {
        removeFromCart(target.closest('.cart-item').dataset.id);
        return;
    }

    if (target.dataset.action === 'decrease' && target.closest('.cart-item')) {
        changeQuantity(target.closest('.cart-item').dataset.id, -1);
        return;
    }

    if (target.dataset.action === 'increase' && target.closest('.cart-item')) {
        changeQuantity(target.closest('.cart-item').dataset.id, 1);
        return;
    }

    if (target.classList.contains('remove-wishlist') && target.closest('.wishlist-item')) {
        removeFromWishlist(target.closest('.wishlist-item').dataset.id);
        return;
    }

    if (target.classList.contains('move-to-cart') && target.closest('.wishlist-item')) {
        moveWishlistToCart(target.closest('.wishlist-item').dataset.id);
        return;
    }

    if (target.classList.contains('clear-cart')) {
        cart = [];
        saveState();
        updateCounters();
        renderCart();
        return;
    }

    if (target.classList.contains('clear-wishlist')) {
        wishlist = [];
        saveState();
        updateCounters();
        renderWishlist();
        return;
    }

    if (target.classList.contains('checkout-cart')) {
        e.preventDefault();
        if (cart.length === 0) return;
        alert('Checkout not implemented yet. Your cart is ready.');
        return;
    }
});

updateCounters();
renderCart();
renderWishlist();