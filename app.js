// AeroShop Core Application JS

// 1. STATE MANAGEMENT
let state = {
  cart: JSON.parse(localStorage.getItem('aeroshop_cart')) || [],
  wishlist: JSON.parse(localStorage.getItem('aeroshop_wishlist')) || [],
  currentUser: JSON.parse(localStorage.getItem('aeroshop_user')) || null,
  products: [...MOCK_PRODUCTS], // copy of product DB to allow dynamic reviews adding
  currentRoute: '',
  lastOrder: null, // Stores the most recently completed order for the success page
  
  // Shop page specific UI states
  shop: {
    categoryFilter: 'all',
    sortOrder: 'rating-desc',
    searchQuery: '',
    minPrice: 0,
    maxPrice: 300,
    currentPage: 1,
    itemsPerPage: 6
  }
};

// Default registered mock user if none exists, to facilitate instant login tests
const DEFAULT_MOCK_USER = {
  name: "Sarah Jenkins",
  email: "sarah123@gmail.com",
  phone: "+1 (555) 234-5678",
  password: "scs25",
  address: "1042 Meridian Ave, Suite 300",
  city: "San Jose",
  zip: "95125",
  orders: [
    {
      id: "ORD-98432",
      date: "2026-05-15",
      items: [
        { title: "AeroSound Max Wireless Headphones", quantity: 1, price: 189.99 },
        { title: "HydraSip Insulated Flask", quantity: 2, price: 24.99 }
      ],
      total: 239.97,
      status: "Delivered"
    },
    {
      id: "ORD-97321",
      date: "2026-06-02",
      items: [
        { title: "ZenMat Eco Yoga Mat", quantity: 1, price: 39.99 }
      ],
      total: 39.99,
      status: "Shipped"
    }
  ]
};

// Seed local storage with default mock credentials and ensure new credentials are registered
let registered = JSON.parse(localStorage.getItem('aeroshop_registered_users')) || [];
if (!registered.some(u => u.email === "sarah123@gmail.com")) {
  registered = registered.filter(u => u.email !== "sarah@example.com");
  registered.push(DEFAULT_MOCK_USER);
  localStorage.setItem('aeroshop_registered_users', JSON.stringify(registered));
}

// 2. INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  // Theme Toggle Listener
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  themeToggleBtn.addEventListener('click', toggleTheme);
  
  // Set Initial Theme
  const savedTheme = localStorage.getItem('aeroshop_theme') || 'light';
  setTheme(savedTheme);

  // Router Setup
  window.addEventListener('hashchange', handleRouting);
  
  // Navigation Search Autocomplete Setup
  setupNavSearch();

  // Sync Badges and Auth Header
  syncBadges();
  syncAuthHeader();

  // Newsletter form submission
  setupNewsletter();

  // Run initial routing
  handleRouting();
}

// 3. ROUTER SYSTEM
function handleRouting() {
  const hash = window.location.hash || '#/';
  state.currentRoute = hash;
  
  // Scroll to top on route change
  window.scrollTo(0, 0);

  // Hide autocomplete box
  document.getElementById('search-suggest-box').style.display = 'none';

  // Parse hash parameters if any
  // e.g. #/shop?category=Electronics
  let mainRoute = hash;
  let queryParams = {};
  
  if (hash.includes('?')) {
    const parts = hash.split('?');
    mainRoute = parts[0];
    const queryStr = parts[1];
    queryStr.split('&').forEach(param => {
      const [key, val] = param.split('=');
      queryParams[decodeURIComponent(key)] = decodeURIComponent(val);
    });
  }

  // Matching Route Pages
  const appView = document.getElementById('app-view');
  
  // Match dynamic routes like #/product/101
  const productDetailMatch = mainRoute.match(/^#\/product\/(\d+)$/);

  if (mainRoute === '#/') {
    renderHome(appView);
  } else if (mainRoute === '#/shop') {
    // Apply URL params if present (e.g. from footer or home category clicks)
    if (queryParams.category) {
      state.shop.categoryFilter = queryParams.category;
    } else if (!hash.includes('category')) {
      state.shop.categoryFilter = 'all'; // reset if navigated directly
    }
    if (queryParams.search) {
      state.shop.searchQuery = queryParams.search;
      document.getElementById('nav-search-input').value = queryParams.search;
    }
    renderShop(appView);
  } else if (productDetailMatch) {
    const productId = parseInt(productDetailMatch[1]);
    renderProductDetails(appView, productId);
  } else if (mainRoute === '#/cart') {
    renderCart(appView);
  } else if (mainRoute === '#/wishlist') {
    renderWishlist(appView);
  } else if (mainRoute === '#/login') {
    renderLogin(appView);
  } else if (mainRoute === '#/register') {
    renderRegister(appView);
  } else if (mainRoute === '#/profile') {
    renderProfile(appView);
  } else if (mainRoute === '#/checkout') {
    renderCheckout(appView);
  } else if (mainRoute === '#/order-success') {
    renderOrderSuccess(appView);
  } else {
    // 404 Fallback
    render404(appView);
  }

  // Update active states on nav links
  updateActiveNavbarLink(mainRoute);
}

function navigate(hash) {
  window.location.hash = hash;
}

function updateActiveNavbarLink(route) {
  const links = document.querySelectorAll('.navbar-nav .nav-link');
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === route || (route === '#/shop' && href === '#/shop')) {
      link.classList.add('active');
      link.style.color = '#6366f1';
    } else {
      link.classList.remove('active');
      link.style.color = '';
    }
  });
}

// 4. THEME TOGGLER
function setTheme(theme) {
  document.documentElement.setAttribute('data-bs-theme', theme);
  localStorage.setItem('aeroshop_theme', theme);
  
  const icon = document.getElementById('theme-toggle-icon');
  if (theme === 'dark') {
    icon.className = 'bi bi-sun-fill';
  } else {
    icon.className = 'bi bi-moon-fill';
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-bs-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
}

// 5. SHARED STATE UTILITIES
function syncBadges() {
  const cartCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = state.wishlist.length;

  const cartBadge = document.getElementById('cart-badge');
  const wishlistBadge = document.getElementById('wishlist-badge');

  if (cartCount > 0) {
    cartBadge.textContent = cartCount;
    cartBadge.classList.remove('d-none');
  } else {
    cartBadge.classList.add('d-none');
  }

  if (wishlistCount > 0) {
    wishlistBadge.textContent = wishlistCount;
    wishlistBadge.classList.remove('d-none');
  } else {
    wishlistBadge.classList.add('d-none');
  }
}

function syncAuthHeader() {
  const authContainer = document.getElementById('nav-auth-container');
  if (state.currentUser) {
    authContainer.innerHTML = `
      <div class="dropdown">
        <button class="btn btn-outline-custom dropdown-toggle d-flex align-items-center" type="button" id="userMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
          <i class="bi bi-person-circle me-2 text-indigo"></i>
          <span>Hi, ${state.currentUser.name.split(' ')[0]}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end shadow-md border-color" aria-labelledby="userMenuButton">
          <li><a class="dropdown-item" href="#/profile"><i class="bi bi-person-bounding-box me-2"></i>My Profile</a></li>
          <li><hr class="dropdown-divider border-color"></li>
          <li><button class="dropdown-item text-danger" id="nav-logout-btn"><i class="bi bi-box-arrow-right me-2"></i>Sign Out</button></li>
        </ul>
      </div>
    `;
    document.getElementById('nav-logout-btn').addEventListener('click', handleLogout);
  } else {
    authContainer.innerHTML = `
      <a class="btn btn-primary-gradient px-4" href="#/login"><i class="bi bi-box-arrow-in-right me-2"></i>Sign In</a>
    `;
  }
}

function handleLogout() {
  state.currentUser = null;
  localStorage.removeItem('aeroshop_user');
  syncAuthHeader();
  navigate('#/login');
}

// 6. GLOBAL SEARCH AUTOCOMPLETE
function setupNavSearch() {
  const searchInput = document.getElementById('nav-search-input');
  const suggestBox = document.getElementById('search-suggest-box');
  const searchForm = document.getElementById('nav-search-form');

  searchInput.addEventListener('input', () => {
    const val = searchInput.value.trim().toLowerCase();
    if (!val) {
      suggestBox.style.display = 'none';
      return;
    }

    const matches = state.products.filter(p => p.title.toLowerCase().includes(val) || p.category.toLowerCase().includes(val)).slice(0, 5);
    
    if (matches.length === 0) {
      suggestBox.innerHTML = `<div class="p-3 text-muted text-center small">No matches found</div>`;
    } else {
      suggestBox.innerHTML = matches.map(p => `
        <a href="#/product/${p.id}" class="search-suggest-item">
          <img src="${p.image}" class="search-suggest-img" alt="${p.title}">
          <div class="flex-grow-1 overflow-hidden">
            <div class="fw-semibold text-truncate text-main" style="font-size: 0.9rem;">${p.title}</div>
            <div class="text-muted small">$${p.price} <span class="badge bg-secondary-subtle text-secondary-emphasis py-0.5 px-1.5 ms-2" style="font-size: 0.7rem;">${p.category}</span></div>
          </div>
        </a>
      `).join('');
    }
    suggestBox.style.display = 'block';
  });

  // Hide autocomplete on click outside
  document.addEventListener('click', (e) => {
    if (!searchForm.contains(e.target)) {
      suggestBox.style.display = 'none';
    }
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
      suggestBox.style.display = 'none';
      navigate(`#/shop?search=${encodeURIComponent(query)}`);
    }
  });
}

function setupNewsletter() {
  const form = document.getElementById('footer-newsletter-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input').value;
      alert(`Thank you for subscribing! We've sent a welcome coupon to ${email}.`);
      form.reset();
    });
  }
}

// Cart & Wishlist Shared Modifiers
function addToCart(productId, qty = 1, showToast = true) {
  const existing = state.cart.find(item => item.productId === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    state.cart.push({ productId, quantity: qty });
  }
  localStorage.setItem('aeroshop_cart', JSON.stringify(state.cart));
  syncBadges();
  if (showToast) {
    alert("Item added to cart successfully!");
  }
}

function toggleWishlist(productId) {
  const index = state.wishlist.indexOf(productId);
  let active = false;
  if (index > -1) {
    state.wishlist.splice(index, 1);
  } else {
    state.wishlist.push(productId);
    active = true;
  }
  localStorage.setItem('aeroshop_wishlist', JSON.stringify(state.wishlist));
  syncBadges();
  return active;
}

// 7. PAGE RENDERING FUNCTIONS

// ----------------------------------------------------
// PAGE 1: HOME PAGE
// ----------------------------------------------------
function renderHome(container) {
  // Let's compute featured products
  const featured = state.products.filter(p => p.featured).slice(0, 4);

  container.innerHTML = `
    <div class="page-fade-in">
      <!-- Hero Banner -->
      <section class="hero-banner p-5">
        <div class="hero-overlay"></div>
        <div class="container hero-content text-start">
          <span class="badge bg-indigo-subtle text-indigo mb-3 px-3 py-2 text-uppercase fw-semibold" style="letter-spacing: 1px; color:#a855f7; border: 1px solid rgba(168,85,247,0.3)">Exclusive Launch Offer</span>
          <h1 class="display-3 fw-bold mb-3 text-white">Discover the Future of Shopping</h1>
          <p class="lead mb-4 text-light opacity-90">Explore our curated collection of next-generation gadgets, designer wear, and premium home goods with zero shipping fees this week.</p>
          <div class="d-flex flex-wrap gap-3">
            <a href="#/shop" class="btn btn-primary-gradient btn-lg px-4 py-3"><i class="bi bi-bag-fill me-2"></i>Shop Collection</a>
            <a href="#/shop?category=Electronics" class="btn btn-outline-light btn-lg px-4 py-3">Explore Tech</a>
          </div>
        </div>
        <div class="hero-img-container d-none d-lg-flex">
          <img src="hero_banner.png" class="hero-img" alt="Luxury Electronics" onerror="this.src='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'">
        </div>
      </section>

      <!-- Featured Categories Section -->
      <section class="mb-5 text-center">
        <h2 class="fw-bold mb-2">Curated Categories</h2>
        <p class="text-muted mb-4">Find exactly what you need in our custom tailored directories</p>
        <div class="row g-4">
          <div class="col-6 col-md-4">
            <div class="category-card" onclick="location.hash='#/shop?category=Electronics'">
              <div class="category-icon"><i class="bi bi-laptop"></i></div>
              <h5 class="fw-semibold mb-1 text-main">Electronics</h5>
              <span class="text-muted small">Gadgets, Webcams & Sound</span>
            </div>
          </div>
          <div class="col-6 col-md-4">
            <div class="category-card" onclick="location.hash='#/shop?category=Fashion'">
              <div class="category-icon"><i class="bi bi-briefcase"></i></div>
              <h5 class="fw-semibold mb-1 text-main">Fashion</h5>
              <span class="text-muted small">Apparel, Bags & Eyewear</span>
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="category-card" onclick="location.hash='#/shop?category=Fitness%20%26%20Home'">
              <div class="category-icon"><i class="bi bi-lightning-charge"></i></div>
              <h5 class="fw-semibold mb-1 text-main">Fitness & Home</h5>
              <span class="text-muted small">Yoga, Insulated Flasks & Lamps</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured Products Section -->
      <section class="mb-5">
        <div class="d-flex justify-content-between align-items-end mb-4">
          <div>
            <h2 class="fw-bold mb-1">Featured Releases</h2>
            <p class="text-muted mb-0">Handpicked items that represent our peak quality standards</p>
          </div>
          <a href="#/shop" class="btn btn-outline-custom">View All Products <i class="bi bi-arrow-right ms-1"></i></a>
        </div>
        <div class="row g-4" id="home-featured-grid">
          <!-- Rendered below -->
        </div>
      </section>

      <!-- Flash Sale Discount Banner with Timer -->
      <section class="card border-0 bg-dark text-white p-5 rounded-4 mb-5 overflow-hidden position-relative" style="background: linear-gradient(135deg, #1e1b4b 0%, #311042 100%);">
        <div class="row g-4 align-items-center position-relative" style="z-index: 2;">
          <div class="col-lg-7">
            <span class="badge bg-danger mb-3 px-3 py-2 text-uppercase fw-semibold">Flash Sale Event</span>
            <h3 class="display-5 fw-bold mb-3">Limited-Time 20% Discount</h3>
            <p class="lead mb-4 text-white-50">Grab premium noise-canceling headphones, smart watches, and workout equipment at unbeatable prices. Extra 10% off for registered members at checkout.</p>
            <div class="d-flex align-items-center gap-3">
              <a href="#/shop" class="btn btn-primary-gradient px-4 py-2.5">Claim Offer Now</a>
              <span class="small text-white-50"><i class="bi bi-shield-check me-1 text-success"></i> 30-Day Moneyback Guarantee</span>
            </div>
          </div>
          <div class="col-lg-5 text-center">
            <h4 class="fw-semibold text-white mb-3" style="font-size: 1.1rem; letter-spacing: 2px; text-transform: uppercase;">Ending In</h4>
            <div class="d-flex justify-content-center gap-3" id="home-countdown-timer">
              <div class="p-3 bg-white bg-opacity-10 rounded-3 text-center" style="min-width: 70px;">
                <div class="fs-2 fw-bold text-white" id="timer-hours">02</div>
                <div class="small text-white-50" style="font-size: 0.75rem;">Hours</div>
              </div>
              <div class="p-3 bg-white bg-opacity-10 rounded-3 text-center" style="min-width: 70px;">
                <div class="fs-2 fw-bold text-white" id="timer-minutes">45</div>
                <div class="small text-white-50" style="font-size: 0.75rem;">Mins</div>
              </div>
              <div class="p-3 bg-white bg-opacity-10 rounded-3 text-center" style="min-width: 70px;">
                <div class="fs-2 fw-bold text-white" id="timer-seconds">12</div>
                <div class="small text-white-50" style="font-size: 0.75rem;">Secs</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  // Render featured items
  const featuredGrid = document.getElementById('home-featured-grid');
  featuredGrid.innerHTML = featured.map(p => renderProductCardHTML(p)).join('');
  attachProductCardEvents(featuredGrid);

  // Start simulated flash sale countdown timer
  startCountdownTimer();
}

function renderProductCardHTML(p) {
  const isWishlisted = state.wishlist.includes(p.id);
  const discountPercent = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
  
  return `
    <div class="col-lg-3 col-md-6 col-sm-6">
      <div class="card card-premium" data-product-id="${p.id}">
        <div class="card-img-wrapper">
          <span class="card-badge-top badge bg-danger">-${discountPercent}%</span>
          <button class="wishlist-btn-absolute ${isWishlisted ? 'active' : ''}" title="Add to Wishlist" data-id="${p.id}">
            <i class="bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'}"></i>
          </button>
          <a href="#/product/${p.id}">
            <img src="${p.image}" class="card-img-top" alt="${p.title}">
          </a>
        </div>
        <div class="card-body d-flex flex-column p-3">
          <span class="text-muted small text-uppercase fw-semibold mb-1" style="font-size: 0.75rem;">${p.category}</span>
          <h5 class="card-title fw-bold fs-6 mb-2">
            <a href="#/product/${p.id}" class="text-decoration-none text-main text-truncate d-block">${p.title}</a>
          </h5>
          <div class="d-flex align-items-center mb-3">
            <span class="rating-stars me-2">
              ${'<i class="bi bi-star-fill"></i>'.repeat(Math.floor(p.rating))}
              ${p.rating % 1 !== 0 ? '<i class="bi bi-star-half"></i>' : ''}
            </span>
            <span class="text-muted small">(${p.reviewsCount})</span>
          </div>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <div>
              <span class="fw-bold fs-5 text-main">$${p.price}</span>
              <span class="text-decoration-line-through text-muted small ms-2">$${p.originalPrice}</span>
            </div>
            <button class="btn btn-primary-gradient btn-sm px-3 py-2 add-to-cart-btn" data-id="${p.id}" title="Add to Cart">
              <i class="bi bi-cart-plus-fill"></i> Add
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function attachProductCardEvents(container) {
  if (!container) return;
  
  // Add to cart click
  container.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id'));
      addToCart(id);
    });
  });

  // Wishlist toggle click
  container.querySelectorAll('.wishlist-btn-absolute').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id'));
      const isActive = toggleWishlist(id);
      
      const icon = btn.querySelector('i');
      if (isActive) {
        btn.classList.add('active');
        icon.className = 'bi bi-heart-fill';
      } else {
        btn.classList.remove('active');
        icon.className = 'bi bi-heart';
      }
    });
  });
}

// Live Countdown timer simulator
let timerInterval = null;
function startCountdownTimer() {
  if (timerInterval) clearInterval(timerInterval);
  
  let hours = 2;
  let minutes = 45;
  let seconds = 12;

  const hrEl = document.getElementById('timer-hours');
  const minEl = document.getElementById('timer-minutes');
  const secEl = document.getElementById('timer-seconds');

  if (!hrEl) return; // not on home page

  timerInterval = setInterval(() => {
    if (seconds > 0) {
      seconds--;
    } else {
      if (minutes > 0) {
        minutes--;
        seconds = 59;
      } else {
        if (hours > 0) {
          hours--;
          minutes = 59;
          seconds = 59;
        } else {
          // Reset countdown to loop
          hours = 4;
          minutes = 0;
          seconds = 0;
        }
      }
    }

    if (hrEl) hrEl.textContent = String(hours).padStart(2, '0');
    if (minEl) minEl.textContent = String(minutes).padStart(2, '0');
    if (secEl) secEl.textContent = String(seconds).padStart(2, '0');
  }, 1000);
}

// ----------------------------------------------------
// PAGE 2: PRODUCT LISTING / SHOP PAGE
// ----------------------------------------------------
function renderShop(container) {
  container.innerHTML = `
    <div class="page-fade-in">
      <div class="row mb-4 align-items-center">
        <div class="col">
          <h2 class="fw-bold mb-1" id="shop-heading-title">Explore Collection</h2>
          <p class="text-muted mb-0" id="shop-result-count">Showing all products</p>
        </div>
        <div class="col-auto">
          <div class="d-flex align-items-center gap-2">
            <span class="text-muted small d-none d-md-inline">Sort by:</span>
            <select class="form-select bg-card border-color w-auto" id="shop-sort-select">
              <option value="rating-desc" ${state.shop.sortOrder === 'rating-desc' ? 'selected' : ''}>Top Rated</option>
              <option value="price-asc" ${state.shop.sortOrder === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-desc" ${state.shop.sortOrder === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <!-- Sidebar Filters -->
        <aside class="col-lg-3">
          <div class="card border-0 bg-card p-4 rounded-4 shadow-sm">
            <!-- Category Filter -->
            <div class="mb-4">
              <h5 class="fw-bold mb-3" style="font-size: 1.1rem;">Category</h5>
              <div class="d-flex flex-column gap-2" id="shop-category-filters">
                <button class="btn btn-sm text-start py-2 px-3 rounded-3 ${state.shop.categoryFilter === 'all' ? 'btn-primary-gradient' : 'btn-outline-custom'}" data-category="all">All Items</button>
                <button class="btn btn-sm text-start py-2 px-3 rounded-3 ${state.shop.categoryFilter === 'Electronics' ? 'btn-primary-gradient' : 'btn-outline-custom'}" data-category="Electronics">Electronics</button>
                <button class="btn btn-sm text-start py-2 px-3 rounded-3 ${state.shop.categoryFilter === 'Fashion' ? 'btn-primary-gradient' : 'btn-outline-custom'}" data-category="Fashion">Fashion</button>
                <button class="btn btn-sm text-start py-2 px-3 rounded-3 ${state.shop.categoryFilter === 'Fitness & Home' ? 'btn-primary-gradient' : 'btn-outline-custom'}" data-category="Fitness & Home">Fitness & Home</button>
              </div>
            </div>

            <!-- Price Range Filter -->
            <div class="mb-4">
              <h5 class="fw-bold mb-2" style="font-size: 1.1rem;">Price Range</h5>
              <div class="d-flex justify-content-between text-muted small mb-2">
                <span id="price-min-val">$${state.shop.minPrice}</span>
                <span id="price-max-val">$${state.shop.maxPrice}</span>
              </div>
              <input type="range" class="form-range" min="0" max="300" step="10" id="shop-price-range" value="${state.shop.maxPrice}">
            </div>

            <!-- Clear Filters Button -->
            <button class="btn btn-outline-danger w-100 py-2.5 rounded-3 btn-sm" id="shop-clear-filters-btn"><i class="bi bi-x-circle me-1"></i> Clear Filters</button>
          </div>
        </aside>

        <!-- Product Grid Area -->
        <div class="col-lg-9">
          <div class="row g-4" id="shop-product-grid">
            <!-- Rendered Dynamically -->
          </div>
          
          <!-- Pagination -->
          <nav class="mt-5" aria-label="Product pagination">
            <ul class="pagination justify-content-center gap-2" id="shop-pagination">
              <!-- Rendered Dynamically -->
            </ul>
          </nav>
        </div>
      </div>
    </div>
  `;

  // Attach filter event listeners
  setupShopFilters(container);
  
  // Render grid
  renderShopGrid();
}

function renderShopGrid() {
  const grid = document.getElementById('shop-product-grid');
  const pagination = document.getElementById('shop-pagination');
  if (!grid) return;

  // Filter products
  let filtered = state.products.filter(p => {
    // Category match
    if (state.shop.categoryFilter !== 'all' && p.category !== state.shop.categoryFilter) {
      return false;
    }
    // Search match
    if (state.shop.searchQuery) {
      const q = state.shop.searchQuery.toLowerCase();
      if (!p.title.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) {
        return false;
      }
    }
    // Price match
    if (p.price < state.shop.minPrice || p.price > state.shop.maxPrice) {
      return false;
    }
    return true;
  });

  // Sort products
  if (state.shop.sortOrder === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.shop.sortOrder === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (state.shop.sortOrder === 'rating-desc') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  // Update headers
  document.getElementById('shop-result-count').textContent = `Showing ${filtered.length} products`;
  const filterTitle = state.shop.categoryFilter === 'all' ? 'Explore Collection' : state.shop.categoryFilter;
  document.getElementById('shop-heading-title').textContent = filterTitle;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="bi bi-emoji-neutral fs-1 text-muted"></i>
        <h4 class="mt-3 fw-bold">No Products Found</h4>
        <p class="text-muted">Try adjusting your filters, price range, or search keyword.</p>
      </div>
    `;
    pagination.innerHTML = '';
    return;
  }

  // Calculate pagination
  const totalPages = Math.ceil(filtered.length / state.shop.itemsPerPage);
  
  // Adjust current page if out of bounds
  if (state.shop.currentPage > totalPages) {
    state.shop.currentPage = 1;
  }

  const startIdx = (state.shop.currentPage - 1) * state.shop.itemsPerPage;
  const paginatedItems = filtered.slice(startIdx, startIdx + state.shop.itemsPerPage);

  // Render cards
  grid.innerHTML = paginatedItems.map(p => renderProductCardHTML(p)).join('');
  attachProductCardEvents(grid);

  // Render Pagination HTML
  if (totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }

  let pagHTML = '';
  // Prev button
  pagHTML += `
    <li class="page-item ${state.shop.currentPage === 1 ? 'disabled' : ''}">
      <button class="page-link rounded-3 border-0 bg-card text-main" data-page="${state.shop.currentPage - 1}"><i class="bi bi-chevron-left"></i></button>
    </li>
  `;

  for (let i = 1; i <= totalPages; i++) {
    pagHTML += `
      <li class="page-item ${state.shop.currentPage === i ? 'active' : ''}">
        <button class="page-link rounded-3 border-0 ${state.shop.currentPage === i ? 'btn-primary-gradient text-white' : 'bg-card text-main'}" data-page="${i}">${i}</button>
      </li>
    `;
  }

  // Next button
  pagHTML += `
    <li class="page-item ${state.shop.currentPage === totalPages ? 'disabled' : ''}">
      <button class="page-link rounded-3 border-0 bg-card text-main" data-page="${state.shop.currentPage + 1}"><i class="bi bi-chevron-right"></i></button>
    </li>
  `;

  pagination.innerHTML = pagHTML;

  // Add click events to pagination links
  pagination.querySelectorAll('.page-link').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = parseInt(btn.getAttribute('data-page'));
      if (page >= 1 && page <= totalPages) {
        state.shop.currentPage = page;
        renderShopGrid();
        window.scrollTo(0, 0);
      }
    });
  });
}

function setupShopFilters(container) {
  // Sort selection listener
  const sortSelect = document.getElementById('shop-sort-select');
  sortSelect.addEventListener('change', (e) => {
    state.shop.sortOrder = e.target.value;
    renderShopGrid();
  });

  // Category filter click listener
  const categoryFilters = document.getElementById('shop-category-filters');
  categoryFilters.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle CSS styles on category sidebars
      categoryFilters.querySelectorAll('button').forEach(b => {
        b.className = 'btn btn-sm text-start py-2 px-3 rounded-3 btn-outline-custom';
      });
      btn.className = 'btn btn-sm text-start py-2 px-3 rounded-3 btn-primary-gradient';
      
      state.shop.categoryFilter = btn.getAttribute('data-category');
      state.shop.currentPage = 1;
      // Sync URL hash state without triggering page reload if possible (hashchange handles it)
      const newHash = `#/shop?category=${encodeURIComponent(state.shop.categoryFilter)}`;
      history.pushState(null, null, newHash);
      state.currentRoute = newHash;
      
      renderShopGrid();
    });
  });

  // Price slider listener
  const priceSlider = document.getElementById('shop-price-range');
  priceSlider.addEventListener('input', (e) => {
    state.shop.maxPrice = parseInt(e.target.value);
    document.getElementById('price-max-val').textContent = `$${state.shop.maxPrice}`;
    state.shop.currentPage = 1;
    renderShopGrid();
  });

  // Clear filters
  document.getElementById('shop-clear-filters-btn').addEventListener('click', () => {
    state.shop.categoryFilter = 'all';
    state.shop.searchQuery = '';
    state.shop.minPrice = 0;
    state.shop.maxPrice = 300;
    state.shop.sortOrder = 'rating-desc';
    state.shop.currentPage = 1;
    
    document.getElementById('nav-search-input').value = '';
    priceSlider.value = 300;
    document.getElementById('price-max-val').textContent = '$300';
    sortSelect.value = 'rating-desc';

    categoryFilters.querySelectorAll('button').forEach(b => {
      b.className = 'btn btn-sm text-start py-2 px-3 rounded-3 btn-outline-custom';
    });
    categoryFilters.querySelector('[data-category="all"]').className = 'btn btn-sm text-start py-2 px-3 rounded-3 btn-primary-gradient';

    history.pushState(null, null, '#/shop');
    state.currentRoute = '#/shop';
    renderShopGrid();
  });
}

// ----------------------------------------------------
// PAGE 3: PRODUCT DETAILS PAGE
// ----------------------------------------------------
function renderProductDetails(container, productId) {
  const p = state.products.find(item => item.id === productId);
  if (!p) {
    render404(container);
    return;
  }

  const isWishlisted = state.wishlist.includes(p.id);
  const discountPercent = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);

  container.innerHTML = `
    <div class="page-fade-in">
      <!-- Breadcrumb -->
      <nav aria-label="breadcrumb" class="mb-4">
        <ol class="breadcrumb">
          <li class="breadcrumb-item"><a href="#/">Home</a></li>
          <li class="breadcrumb-item"><a href="#/shop?category=${encodeURIComponent(p.category)}">${p.category}</a></li>
          <li class="breadcrumb-item active" aria-current="page">${p.title}</li>
        </ol>
      </nav>

      <div class="row g-5 mb-5">
        <!-- Gallery Section -->
        <div class="col-lg-6">
          <div class="d-flex flex-column gap-3">
            <div class="text-center bg-card p-3 rounded-4" style="border: 1px solid var(--border-color)">
              <img src="${p.image}" class="gallery-main img-fluid w-100" id="main-product-img" alt="${p.title}">
            </div>
            <!-- Thumbnails -->
            <div class="d-flex gap-2 justify-content-center">
              ${(p.images || [p.image]).map((img, idx) => `
                <img src="${img}" class="gallery-thumbnail rounded-3 ${idx === 0 ? 'active' : ''}" data-idx="${idx}" alt="${p.title} thumb ${idx}">
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Info / Buying Action Section -->
        <div class="col-lg-6">
          <div class="d-flex flex-column h-100">
            <div class="mb-3">
              <span class="badge bg-secondary-subtle text-secondary-emphasis mb-2 py-2 px-3 fw-semibold text-uppercase" style="font-size: 0.8rem; letter-spacing: 0.5px">${p.category}</span>
              <h1 class="fw-bold mb-2 text-main">${p.title}</h1>
              
              <div class="d-flex align-items-center mb-3">
                <span class="rating-stars me-2 fs-5">
                  ${'<i class="bi bi-star-fill"></i>'.repeat(Math.floor(p.rating))}
                  ${p.rating % 1 !== 0 ? '<i class="bi bi-star-half"></i>' : ''}
                </span>
                <span class="text-muted small fs-6">(${p.reviewsCount} Customer Reviews)</span>
              </div>
            </div>

            <!-- Price Block -->
            <div class="p-3 bg-card border-color rounded-3 mb-4 d-flex align-items-center gap-3">
              <span class="fs-2 fw-bold text-main">$${p.price}</span>
              <span class="fs-5 text-decoration-line-through text-muted">$${p.originalPrice}</span>
              <span class="badge bg-danger-subtle text-danger px-2.5 py-1.5 fw-semibold" style="font-size: 0.9rem;">Save ${discountPercent}%</span>
            </div>

            <p class="text-muted mb-4 lead" style="font-size: 0.95rem;">${p.description}</p>

            <!-- Quantity & Actions -->
            <div class="d-flex flex-wrap gap-3 align-items-center mt-3 mb-4">
              <span class="fw-semibold text-muted">Quantity:</span>
              <div class="quantity-control shadow-sm">
                <button id="qty-minus" aria-label="Decrease Quantity"><i class="bi bi-minus"></i></button>
                <input type="text" value="1" readonly id="qty-input">
                <button id="qty-plus" aria-label="Increase Quantity"><i class="bi bi-plus"></i></button>
              </div>

              <button class="btn btn-primary-gradient px-4 py-2.5 d-flex align-items-center gap-2" id="detail-add-to-cart">
                <i class="bi bi-cart-plus-fill fs-5"></i> Add to Shopping Cart
              </button>

              <button class="btn btn-outline-custom p-2.5 rounded-3 d-flex align-items-center justify-content-center ${isWishlisted ? 'text-danger' : ''}" id="detail-wishlist-toggle" title="Save to Wishlist" style="width: 46px; height: 46px;">
                <i class="bi ${isWishlisted ? 'bi-heart-fill' : 'bi-heart'} fs-4"></i>
              </button>
            </div>

            <hr class="border-color my-2">

            <!-- Stock status / specs summary -->
            <div class="d-grid gap-2 small text-muted">
              <div><strong class="text-main">Availability:</strong> <span class="text-success fw-semibold"><i class="bi bi-check-circle-fill me-1"></i> In Stock & Ready to Ship</span></div>
              <div><strong class="text-main">Estimated Delivery:</strong> 2 - 4 Business Days</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Specs & Reviews Tabs -->
      <section class="mt-5">
        <ul class="nav nav-tabs border-color gap-2 mb-4" id="detailsTab" role="tablist">
          <li class="nav-item" role="presentation">
            <button class="nav-link active fw-semibold text-main border-0 px-4 py-3" id="specs-tab" data-bs-toggle="tab" data-bs-target="#specs" type="button" role="tab" aria-controls="specs" aria-selected="true"><i class="bi bi-card-list me-2 text-indigo"></i>Specifications</button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link fw-semibold text-main border-0 px-4 py-3" id="reviews-tab" data-bs-toggle="tab" data-bs-target="#reviews" type="button" role="tab" aria-controls="reviews" aria-selected="false"><i class="bi bi-chat-text-fill me-2 text-indigo"></i>Reviews (${p.reviews.length})</button>
          </li>
        </ul>

        <div class="tab-content bg-card border-color rounded-4 p-4 shadow-sm" id="detailsTabContent">
          <!-- Specifications Tab -->
          <div class="tab-pane fade show active" id="specs" role="tabpanel" aria-labelledby="specs-tab">
            <div class="table-responsive">
              <table class="table table-striped table-hover mb-0">
                <tbody>
                  ${Object.entries(p.specs).map(([key, val]) => `
                    <tr>
                      <td class="fw-semibold text-main py-2.5" style="width: 30%; border-color: var(--border-color);">${key}</td>
                      <td class="text-muted py-2.5" style="border-color: var(--border-color);">${val}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Reviews Tab -->
          <div class="tab-pane fade" id="reviews" role="tabpanel" aria-labelledby="reviews-tab">
            <div class="row g-4">
              <!-- Customer Review Listings -->
              <div class="col-lg-7" id="product-reviews-list">
                <!-- Dynamically Rendered Reviews list -->
              </div>

              <!-- Add Review Form -->
              <div class="col-lg-5">
                <div class="card bg-body border-color p-4 rounded-3 shadow-none">
                  <h5 class="fw-bold mb-3 text-main">Write a Customer Review</h5>
                  <form id="add-review-form">
                    <div class="mb-3">
                      <label class="form-label text-muted small fw-semibold">Your Rating</label>
                      <div class="d-flex gap-2 fs-4 text-warning" id="rating-input-stars">
                        <i class="bi bi-star star-rating-choice" data-val="1" style="cursor: pointer;"></i>
                        <i class="bi bi-star star-rating-choice" data-val="2" style="cursor: pointer;"></i>
                        <i class="bi bi-star star-rating-choice" data-val="3" style="cursor: pointer;"></i>
                        <i class="bi bi-star star-rating-choice" data-val="4" style="cursor: pointer;"></i>
                        <i class="bi bi-star star-rating-choice" data-val="5" style="cursor: pointer;"></i>
                      </div>
                      <input type="hidden" id="review-rating-val" value="5" required>
                    </div>

                    <div class="mb-3">
                      <label for="review-name" class="form-label text-muted small fw-semibold">Your Name</label>
                      <input type="text" class="form-control bg-card border-color shadow-none" id="review-name" required placeholder="e.g. Jane Smith">
                    </div>

                    <div class="mb-3">
                      <label for="review-text" class="form-label text-muted small fw-semibold">Your Review Comments</label>
                      <textarea class="form-control bg-card border-color shadow-none" id="review-text" rows="4" required placeholder="What did you like or dislike about this product?"></textarea>
                    </div>

                    <button class="btn btn-primary-gradient w-100 py-2.5 rounded-3" type="submit">Submit Customer Review</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  // Gallery interactive swap
  const mainImg = document.getElementById('main-product-img');
  container.querySelectorAll('.gallery-thumbnail').forEach(thumb => {
    thumb.addEventListener('click', () => {
      container.querySelectorAll('.gallery-thumbnail').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const idx = parseInt(thumb.getAttribute('data-idx'));
      mainImg.src = p.images ? p.images[idx] : p.image;
    });
  });

  // Quantity control listeners
  const qtyInput = document.getElementById('qty-input');
  document.getElementById('qty-minus').addEventListener('click', () => {
    let val = parseInt(qtyInput.value);
    if (val > 1) qtyInput.value = val - 1;
  });
  document.getElementById('qty-plus').addEventListener('click', () => {
    let val = parseInt(qtyInput.value);
    qtyInput.value = val + 1;
  });

  // Add to cart detail page
  document.getElementById('detail-add-to-cart').addEventListener('click', () => {
    const qty = parseInt(qtyInput.value);
    addToCart(p.id, qty);
  });

  // Detail wishlist toggle
  const wishBtn = document.getElementById('detail-wishlist-toggle');
  wishBtn.addEventListener('click', () => {
    const isActive = toggleWishlist(p.id);
    const icon = wishBtn.querySelector('i');
    if (isActive) {
      wishBtn.classList.add('text-danger');
      icon.className = 'bi bi-heart-fill';
    } else {
      wishBtn.classList.remove('text-danger');
      icon.className = 'bi bi-heart';
    }
  });

  // Render Reviews List
  renderReviewsList(p);

  // Setup dynamic review star clicks
  const ratingStars = container.querySelectorAll('.star-rating-choice');
  const ratingValInput = document.getElementById('review-rating-val');
  
  // Set default visual to 5 stars
  updateStarsVisual(5);

  ratingStars.forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.getAttribute('data-val'));
      ratingValInput.value = val;
      updateStarsVisual(val);
    });
  });

  function updateStarsVisual(rating) {
    ratingStars.forEach(s => {
      const sVal = parseInt(s.getAttribute('data-val'));
      if (sVal <= rating) {
        s.className = 'bi bi-star-fill star-rating-choice';
      } else {
        s.className = 'bi bi-star star-rating-choice';
      }
    });
  }

  // Handle Review submission
  const reviewForm = document.getElementById('add-review-form');
  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('review-name').value.trim();
    const comment = document.getElementById('review-text').value.trim();
    const rating = parseInt(ratingValInput.value);

    // Push new review to the product object inside state
    const newRev = {
      name,
      rating,
      comment,
      date: new Date().toISOString().split('T')[0]
    };
    
    p.reviews.unshift(newRev);
    p.reviewsCount += 1;
    
    // Re-render reviews list
    renderReviewsList(p);
    
    // Update badge on reviews tab button
    document.getElementById('reviews-tab').innerHTML = `<i class="bi bi-chat-text-fill me-2 text-indigo"></i>Reviews (${p.reviews.length})`;

    // Reset Form
    reviewForm.reset();
    ratingValInput.value = 5;
    updateStarsVisual(5);

    alert("Thank you! Your customer review has been added.");
  });
}

function renderReviewsList(product) {
  const reviewsContainer = document.getElementById('product-reviews-list');
  if (!reviewsContainer) return;

  if (product.reviews.length === 0) {
    reviewsContainer.innerHTML = `
      <div class="text-center py-4 text-muted">
        <i class="bi bi-chat-left-dots fs-3 mb-2"></i>
        <p>No customer reviews yet. Be the first to share your thoughts!</p>
      </div>
    `;
    return;
  }

  reviewsContainer.innerHTML = product.reviews.map(rev => `
    <div class="card bg-body border-color p-3 rounded-3 mb-3 shadow-none">
      <div class="d-flex justify-content-between align-items-start mb-2">
        <div>
          <h6 class="fw-bold mb-0 text-main">${rev.name}</h6>
          <span class="rating-stars small">
            ${'<i class="bi bi-star-fill"></i>'.repeat(rev.rating)}
            ${'<i class="bi bi-star text-muted"></i>'.repeat(5 - rev.rating)}
          </span>
        </div>
        <span class="text-muted small">${rev.date}</span>
      </div>
      <p class="text-muted small mb-0">${rev.comment}</p>
    </div>
  `).join('');
}

// ----------------------------------------------------
// PAGE 4: CART PAGE
// ----------------------------------------------------
function renderCart(container) {
  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="page-fade-in text-center py-5">
        <div class="mb-4 text-muted"><i class="bi bi-cart-x" style="font-size: 5rem;"></i></div>
        <h2 class="fw-bold">Your Cart is Empty</h2>
        <p class="text-muted mb-4">Looks like you haven't added any products to your cart yet.</p>
        <a href="#/shop" class="btn btn-primary-gradient btn-lg px-5 py-2.5 rounded-3">Return to Shop</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="page-fade-in">
      <h2 class="fw-bold mb-4">Shopping Cart</h2>
      
      <div class="row g-4">
        <!-- Cart Items List -->
        <div class="col-lg-8">
          <div class="card border-0 bg-card rounded-4 p-4 shadow-sm">
            <!-- Headers -->
            <div class="row d-none d-md-flex pb-3 border-bottom border-color text-muted fw-semibold small">
              <div class="col-6">Product</div>
              <div class="col-2 text-center">Price</div>
              <div class="col-2 text-center">Quantity</div>
              <div class="col-2 text-end">Total</div>
            </div>

            <!-- Items -->
            <div id="cart-items-container">
              <!-- Rendered Below -->
            </div>
          </div>
        </div>

        <!-- Order Summary Side Card -->
        <div class="col-lg-4">
          <div class="card border-0 bg-card p-4 rounded-4 shadow-sm" id="cart-summary-card">
            <!-- Rendered below -->
          </div>
        </div>
      </div>
    </div>
  `;

  renderCartItemsAndSummary();
}

function renderCartItemsAndSummary() {
  const itemsContainer = document.getElementById('cart-items-container');
  const summaryCard = document.getElementById('cart-summary-card');
  if (!itemsContainer || !summaryCard) return;

  let subtotal = 0;
  
  // Render Cart Item Rows
  itemsContainer.innerHTML = state.cart.map(item => {
    const p = state.products.find(prod => prod.id === item.productId);
    if (!p) return '';

    const itemTotal = p.price * item.quantity;
    subtotal += itemTotal;

    return `
      <div class="row cart-item-row" data-id="${p.id}">
        <!-- Product Detail (thumbnail + title) -->
        <div class="col-md-6 col-12 d-flex align-items-center mb-3 mb-md-0">
          <a href="#/product/${p.id}">
            <img src="${p.image}" class="cart-item-img me-3" alt="${p.title}">
          </a>
          <div>
            <h6 class="fw-bold mb-1"><a href="#/product/${p.id}" class="text-decoration-none text-main">${p.title}</a></h6>
            <span class="text-muted small">Category: ${p.category}</span>
          </div>
        </div>
        
        <!-- Unit Price -->
        <div class="col-md-2 col-4 text-md-center">
          <div class="small text-muted d-md-none fw-semibold">Price</div>
          <span class="text-main fw-semibold">$${p.price}</span>
        </div>

        <!-- Quantity Adjuster -->
        <div class="col-md-2 col-4 d-flex justify-content-md-center align-items-center">
          <div class="small text-muted d-md-none fw-semibold me-2">Qty</div>
          <div class="quantity-control shadow-none" style="scale: 0.9;">
            <button class="cart-qty-minus" data-id="${p.id}"><i class="bi bi-minus"></i></button>
            <input type="text" value="${item.quantity}" readonly>
            <button class="cart-qty-plus" data-id="${p.id}"><i class="bi bi-plus"></i></button>
          </div>
        </div>

        <!-- Total Price & Remove Button -->
        <div class="col-md-2 col-4 d-flex flex-column align-items-end justify-content-center">
          <div class="small text-muted d-md-none fw-semibold">Total</div>
          <div class="d-flex align-items-center justify-content-end w-100 gap-2">
            <span class="text-main fw-bold">$${itemTotal.toFixed(2)}</span>
            <button class="btn btn-sm btn-outline-danger border-0 cart-remove-btn" data-id="${p.id}" title="Remove Item"><i class="bi bi-trash3-fill"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Tax (8%) & Shipping details
  const tax = subtotal * 0.08;
  const shipping = subtotal > 100 ? 0 : 15.00;
  const total = subtotal + tax + shipping;

  // Render Summary card contents
  summaryCard.innerHTML = `
    <h5 class="fw-bold mb-4 text-main">Order Summary</h5>
    <div class="d-grid gap-3 mb-4">
      <div class="d-flex justify-content-between">
        <span class="text-muted">Subtotal</span>
        <span class="fw-semibold text-main">$${subtotal.toFixed(2)}</span>
      </div>
      <div class="d-flex justify-content-between">
        <span class="text-muted">Est. Tax (8%)</span>
        <span class="fw-semibold text-main">$${tax.toFixed(2)}</span>
      </div>
      <div class="d-flex justify-content-between">
        <span class="text-muted">Shipping</span>
        <span class="fw-semibold text-main">${shipping === 0 ? '<span class="text-success">FREE</span>' : '$' + shipping.toFixed(2)}</span>
      </div>
      ${shipping > 0 ? `
        <div class="alert alert-warning py-2 px-3 small border-0 mb-0">
          <i class="bi bi-info-circle me-1"></i> Add <strong>$${(100 - subtotal).toFixed(2)}</strong> more to unlock FREE shipping!
        </div>
      ` : ''}
    </div>
    <hr class="border-color my-3">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <span class="fw-bold text-main fs-5">Estimated Total</span>
      <span class="fw-extrabold text-main fs-4">$${total.toFixed(2)}</span>
    </div>

    <a href="#/checkout" class="btn btn-primary-gradient w-100 py-3 rounded-3 fw-bold shadow-md d-block text-center text-decoration-none">
      Proceed to Checkout <i class="bi bi-arrow-right-short fs-5 align-middle"></i>
    </a>
    
    <div class="text-center mt-3">
      <a href="#/shop" class="small text-muted text-decoration-none"><i class="bi bi-chevron-left me-1"></i> Continue Shopping</a>
    </div>
  `;

  // Attach Item Controls Event Listeners
  attachCartControlListeners();
}

function attachCartControlListeners() {
  const itemsContainer = document.getElementById('cart-items-container');
  if (!itemsContainer) return;

  // Decrease quantity
  itemsContainer.querySelectorAll('.cart-qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const item = state.cart.find(i => i.productId === id);
      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          // If 1, remove completely
          state.cart = state.cart.filter(i => i.productId !== id);
        }
        saveAndReloadCart();
      }
    });
  });

  // Increase quantity
  itemsContainer.querySelectorAll('.cart-qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const item = state.cart.find(i => i.productId === id);
      if (item) {
        item.quantity += 1;
        saveAndReloadCart();
      }
    });
  });

  // Delete button
  itemsContainer.querySelectorAll('.cart-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      state.cart = state.cart.filter(i => i.productId !== id);
      saveAndReloadCart();
    });
  });

  function saveAndReloadCart() {
    localStorage.setItem('aeroshop_cart', JSON.stringify(state.cart));
    syncBadges();
    
    // Check if cart became empty, reload whole cart page layout
    if (state.cart.length === 0) {
      renderCart(document.getElementById('app-view'));
    } else {
      renderCartItemsAndSummary();
    }
  }
}

// ----------------------------------------------------
// PAGE 5: WISHLIST PAGE
// ----------------------------------------------------
function renderWishlist(container) {
  if (state.wishlist.length === 0) {
    container.innerHTML = `
      <div class="page-fade-in text-center py-5">
        <div class="mb-4 text-muted"><i class="bi bi-heartbreak" style="font-size: 5rem; color: #94a3b8"></i></div>
        <h2 class="fw-bold">Your Wishlist is Empty</h2>
        <p class="text-muted mb-4">Click the heart icons on the product cards to add them to your wishlist.</p>
        <a href="#/shop" class="btn btn-primary-gradient btn-lg px-5 py-2.5 rounded-3">Explore Catalog</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="page-fade-in">
      <h2 class="fw-bold mb-1">Your Wishlist</h2>
      <p class="text-muted mb-4">Items saved for future shopping purchases</p>

      <div class="row g-4" id="wishlist-grid">
        <!-- Rendered dynamically -->
      </div>
    </div>
  `;

  renderWishlistItems();
}

function renderWishlistItems() {
  const grid = document.getElementById('wishlist-grid');
  if (!grid) return;

  const items = state.products.filter(p => state.wishlist.includes(p.id));

  grid.innerHTML = items.map(p => `
    <div class="col-lg-3 col-md-6 col-sm-6" id="wish-card-${p.id}">
      <div class="card card-premium">
        <div class="card-img-wrapper">
          <button class="wishlist-btn-absolute active remove-wish-btn" title="Remove" data-id="${p.id}">
            <i class="bi bi-heart-fill" style="color: #e11d48"></i>
          </button>
          <a href="#/product/${p.id}">
            <img src="${p.image}" class="card-img-top" alt="${p.title}">
          </a>
        </div>
        <div class="card-body d-flex flex-column p-3">
          <span class="text-muted small text-uppercase fw-semibold mb-1" style="font-size: 0.75rem;">${p.category}</span>
          <h5 class="card-title fw-bold fs-6 mb-2">
            <a href="#/product/${p.id}" class="text-decoration-none text-main text-truncate d-block">${p.title}</a>
          </h5>
          <div class="d-flex align-items-center mb-3">
            <span class="rating-stars me-2">
              ${'<i class="bi bi-star-fill"></i>'.repeat(Math.floor(p.rating))}
              ${p.rating % 1 !== 0 ? '<i class="bi bi-star-half"></i>' : ''}
            </span>
            <span class="text-muted small">(${p.reviewsCount})</span>
          </div>
          <div class="mt-auto d-grid gap-2">
            <div class="fw-bold fs-5 text-main mb-1">$${p.price}</div>
            <button class="btn btn-primary-gradient btn-sm py-2 rounded-3 w-100 move-to-cart-btn" data-id="${p.id}">
              <i class="bi bi-cart-plus-fill me-1"></i> Move to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  // Attach button triggers
  grid.querySelectorAll('.remove-wish-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id'));
      toggleWishlist(id);
      
      // Animate remove card
      const card = document.getElementById(`wish-card-${id}`);
      if (card) {
        card.style.transform = 'scale(0.8)';
        card.style.opacity = '0';
        setTimeout(() => {
          if (state.wishlist.length === 0) {
            renderWishlist(document.getElementById('app-view'));
          } else {
            renderWishlistItems();
          }
        }, 300);
      }
    });
  });

  grid.querySelectorAll('.move-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'));
      addToCart(id, 1, false);
      toggleWishlist(id); // remove from wishlist

      alert("Moved to shopping cart successfully!");
      if (state.wishlist.length === 0) {
        renderWishlist(document.getElementById('app-view'));
      } else {
        renderWishlistItems();
      }
    });
  });
}

// ----------------------------------------------------
// PAGE 6 & 7: LOGIN & REGISTER PAGES
// ----------------------------------------------------
function renderLogin(container) {
  container.innerHTML = `
    <div class="page-fade-in d-flex justify-content-center align-items-center py-5">
      <div class="card border-0 bg-card rounded-4 p-4 p-md-5 shadow-md w-100" style="max-width: 480px;">
        <div class="text-center mb-4">
          <i class="bi bi-rocket-takeoff-fill fs-1 text-primary mb-2 d-inline-block" style="background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"></i>
          <h3 class="fw-bold text-main">Welcome Back</h3>
          <p class="text-muted small">Sign in to sync your cart, wishlist, and check orders</p>
        </div>

        <form id="login-form">
          <div class="form-floating mb-3">
            <input type="email" class="form-control bg-transparent border-color shadow-none" id="login-email" required placeholder="name@example.com" value="sarah123@gmail.com">
            <label for="login-email" class="text-muted">Email address</label>
          </div>
          <div class="form-floating mb-3 position-relative">
            <input type="password" class="form-control bg-transparent border-color shadow-none pe-5" id="login-password" required placeholder="Password" value="scs25">
            <label for="login-password" class="text-muted">Password</label>
            <button type="button" class="btn position-absolute top-50 end-0 translate-middle-y me-2 border-0 bg-transparent text-muted" id="toggle-password-visibility" style="z-index: 10;" aria-label="Toggle password visibility">
              <i class="bi bi-eye-slash-fill" id="eye-icon"></i>
            </button>
          </div>

          <div class="d-flex justify-content-between align-items-center mb-4">
            <div class="form-check">
              <input class="form-check-input shadow-none" type="checkbox" id="login-remember" checked>
              <label class="form-check-label text-muted small" for="login-remember">Remember Me</label>
            </div>
            <a href="#" class="small text-decoration-none text-indigo" onclick="alert('Forgot password mockup: Enter email and verify code. System seeded with default user credentials (sarah123@gmail.com / scs25).')">Forgot Password?</a>
          </div>

          <button class="btn btn-primary-gradient w-100 py-3 rounded-3 fw-bold fs-6 shadow-md mb-3" type="submit">Sign In Account</button>
          
          <div class="text-center small text-muted">
            Don't have an account? <a href="#/register" class="text-indigo text-decoration-none fw-semibold">Sign Up Now</a>
          </div>
        </form>
      </div>
    </div>
  `;

  // Toggle password visibility
  const passInput = document.getElementById('login-password');
  const toggleBtn = document.getElementById('toggle-password-visibility');
  const eyeIcon = document.getElementById('eye-icon');

  toggleBtn.addEventListener('click', () => {
    if (passInput.type === 'password') {
      passInput.type = 'text';
      eyeIcon.className = 'bi bi-eye-fill';
    } else {
      passInput.type = 'password';
      eyeIcon.className = 'bi bi-eye-slash-fill';
    }
  });

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-password').value.trim();

    const registeredUsers = JSON.parse(localStorage.getItem('aeroshop_registered_users')) || [];
    const matched = registeredUsers.find(u => u.email === email && u.password === pass);

    if (matched) {
      state.currentUser = matched;
      localStorage.setItem('aeroshop_user', JSON.stringify(matched));
      syncAuthHeader();
      syncBadges();

      // Show animated dynamic successful screen inside card
      const cardBody = container.querySelector('.card');
      cardBody.innerHTML = `
        <div class="text-center py-5">
          <div class="success-checkmark mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" style="width: 80px; height: 80px;">
              <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
              <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
            </svg>
          </div>
          <h4 class="fw-bold text-success mb-2">successful</h4>
          <p class="text-muted mb-0">Welcome back, ${matched.name}!</p>
        </div>
      `;

      setTimeout(() => {
        navigate('#/');
      }, 1500);
    } else {
      alert("Invalid email credentials or password! Hint: Use the pre-filled demo user.");
    }
  });
}

function renderRegister(container) {
  container.innerHTML = `
    <div class="page-fade-in d-flex justify-content-center align-items-center py-5">
      <div class="card border-0 bg-card rounded-4 p-4 p-md-5 shadow-md w-100" style="max-width: 520px;">
        <div class="text-center mb-4">
          <i class="bi bi-person-plus-fill fs-1 text-primary mb-2 d-inline-block" style="background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"></i>
          <h3 class="fw-bold text-main">Create Account</h3>
          <p class="text-muted small">Register to checkout and track order updates</p>
        </div>

        <form id="register-form">
          <div class="row g-2 mb-3">
            <div class="col-md-12">
              <div class="form-floating">
                <input type="text" class="form-control bg-transparent border-color shadow-none" id="reg-name" required placeholder="Full Name">
                <label for="reg-name" class="text-muted">Full Name</label>
              </div>
            </div>
          </div>
          <div class="form-floating mb-3">
            <input type="email" class="form-control bg-transparent border-color shadow-none" id="reg-email" required placeholder="name@example.com">
            <label for="reg-email" class="text-muted">Email address</label>
          </div>
          <div class="form-floating mb-3">
            <input type="tel" class="form-control bg-transparent border-color shadow-none" id="reg-phone" required placeholder="Phone Number">
            <label for="reg-phone" class="text-muted">Phone Number</label>
          </div>
          <div class="row g-2 mb-3">
            <div class="col-md-6">
              <div class="form-floating">
                <input type="password" class="form-control bg-transparent border-color shadow-none" id="reg-pass" required placeholder="Password">
                <label for="reg-pass" class="text-muted">Password</label>
              </div>
            </div>
            <div class="col-md-6">
              <div class="form-floating">
                <input type="password" class="form-control bg-transparent border-color shadow-none" id="reg-confirm-pass" required placeholder="Confirm Password">
                <label for="reg-confirm-pass" class="text-muted">Confirm Password</label>
              </div>
            </div>
          </div>

          <div class="form-check mb-4 text-start">
            <input class="form-check-input shadow-none" type="checkbox" id="reg-terms" required checked>
            <label class="form-check-label text-muted small" for="reg-terms">I agree to the Terms of Service & Privacy Policy.</label>
          </div>

          <button class="btn btn-secondary-gradient w-100 py-3 rounded-3 fw-bold fs-6 shadow-md mb-3" type="submit">Sign Up Account</button>
          
          <div class="text-center small text-muted">
            Already have an account? <a href="#/login" class="text-indigo text-decoration-none fw-semibold">Sign In Here</a>
          </div>
        </form>
      </div>
    </div>
  `;

  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-pass').value;
    const confirm = document.getElementById('reg-confirm-pass').value;

    if (password !== confirm) {
      alert("Passwords do not match!");
      return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem('aeroshop_registered_users')) || [];
    const exists = registeredUsers.some(u => u.email === email);

    if (exists) {
      alert("An account with this email address already exists!");
      return;
    }

    // Register User
    const newUser = {
      name,
      email,
      phone,
      password,
      address: "",
      city: "",
      zip: "",
      orders: []
    };

    registeredUsers.push(newUser);
    localStorage.setItem('aeroshop_registered_users', JSON.stringify(registeredUsers));

    // Log the user in immediately
    state.currentUser = newUser;
    localStorage.setItem('aeroshop_user', JSON.stringify(newUser));
    syncAuthHeader();
    syncBadges();

    alert(`Welcome, ${name}! Your account registration was successful.`);
    navigate('#/');
  });
}

// ----------------------------------------------------
// PAGE 8: PROFILE PAGE
// ----------------------------------------------------
function renderProfile(container) {
  if (!state.currentUser) {
    container.innerHTML = `
      <div class="page-fade-in text-center py-5">
        <i class="bi bi-lock-fill text-muted fs-1 mb-3"></i>
        <h2 class="fw-bold">Sign In Required</h2>
        <p class="text-muted mb-4">Please log in to access your personal profile page and orders dashboard.</p>
        <a href="#/login" class="btn btn-primary-gradient px-4 py-2.5 rounded-3">Go to Login</a>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="page-fade-in">
      <h2 class="fw-bold mb-1">User Account Dashboard</h2>
      <p class="text-muted mb-4">Manage your profile details and check order receipts</p>

      <div class="row g-4">
        <!-- Edit Profile UI Card -->
        <div class="col-lg-5">
          <div class="card border-0 bg-card p-4 rounded-4 shadow-sm">
            <h5 class="fw-bold mb-4 text-main"><i class="bi bi-person-lines-fill me-2 text-indigo"></i>Profile Information</h5>
            
            <form id="profile-edit-form">
              <div class="mb-3">
                <label for="prof-name" class="form-label text-muted small fw-semibold">Full Name</label>
                <input type="text" class="form-control bg-transparent border-color shadow-none" id="prof-name" value="${state.currentUser.name}" required>
              </div>
              <div class="mb-3">
                <label for="prof-email" class="form-label text-muted small fw-semibold">Email Address</label>
                <input type="email" class="form-control bg-transparent border-color shadow-none" id="prof-email" value="${state.currentUser.email}" readonly disabled>
                <div class="form-text small text-muted">Email cannot be altered.</div>
              </div>
              <div class="mb-3">
                <label for="prof-phone" class="form-label text-muted small fw-semibold">Phone Number</label>
                <input type="tel" class="form-control bg-transparent border-color shadow-none" id="prof-phone" value="${state.currentUser.phone}" required>
              </div>
              <div class="mb-3">
                <label for="prof-address" class="form-label text-muted small fw-semibold">Default Shipping Address</label>
                <input type="text" class="form-control bg-transparent border-color shadow-none" id="prof-address" value="${state.currentUser.address || ''}" placeholder="Street Address">
              </div>
              <div class="row g-2 mb-4">
                <div class="col-8">
                  <label for="prof-city" class="form-label text-muted small fw-semibold">City</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="prof-city" value="${state.currentUser.city || ''}" placeholder="City">
                </div>
                <div class="col-4">
                  <label for="prof-zip" class="form-label text-muted small fw-semibold">Zip Code</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="prof-zip" value="${state.currentUser.zip || ''}" placeholder="Zip Code">
                </div>
              </div>
              
              <button class="btn btn-primary-gradient w-100 py-3 rounded-3 fw-bold" type="submit">Update Profile Details</button>
            </form>
          </div>
        </div>

        <!-- Order History Listing -->
        <div class="col-lg-7">
          <div class="card border-0 bg-card p-4 rounded-4 shadow-sm h-100">
            <h5 class="fw-bold mb-4 text-main"><i class="bi bi-clock-history me-2 text-indigo"></i>Order History Dashboard</h5>
            
            <div class="d-grid gap-3" id="profile-orders-list">
              <!-- Rendered Below -->
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Render orders
  renderProfileOrders();

  // Handle Edit profile updates
  document.getElementById('profile-edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('prof-name').value.trim();
    const phone = document.getElementById('prof-phone').value.trim();
    const address = document.getElementById('prof-address').value.trim();
    const city = document.getElementById('prof-city').value.trim();
    const zip = document.getElementById('prof-zip').value.trim();

    // Update in memory state
    state.currentUser.name = name;
    state.currentUser.phone = phone;
    state.currentUser.address = address;
    state.currentUser.city = city;
    state.currentUser.zip = zip;

    // Persist to user storage and current session
    localStorage.setItem('aeroshop_user', JSON.stringify(state.currentUser));

    const registered = JSON.parse(localStorage.getItem('aeroshop_registered_users')) || [];
    const uIdx = registered.findIndex(u => u.email === state.currentUser.email);
    if (uIdx > -1) {
      registered[uIdx] = state.currentUser;
      localStorage.setItem('aeroshop_registered_users', JSON.stringify(registered));
    }

    // Refresh layout state
    syncAuthHeader();
    alert("Profile information updated successfully!");
  });
}

function renderProfileOrders() {
  const container = document.getElementById('profile-orders-list');
  if (!container || !state.currentUser) return;

  const orders = state.currentUser.orders || [];

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-card-checklist fs-1"></i>
        <h6 class="mt-3">No orders found yet</h6>
        <p class="small text-muted">Purchase products to build your history profile.</p>
      </div>
    `;
    return;
  }

  // Sort orders descending by date or id
  const sorted = [...orders].reverse();

  container.innerHTML = sorted.map(ord => `
    <div class="card bg-body border-color p-3.5 rounded-3 shadow-none">
      <div class="row align-items-center g-3">
        <div class="col-sm-6">
          <div class="fw-bold text-main" style="font-size: 0.95rem;">ID: ${ord.id}</div>
          <div class="text-muted small">Date: ${ord.date}</div>
        </div>
        <div class="col-sm-3 text-sm-center">
          <div class="text-muted small">Amount Paid</div>
          <div class="fw-bold text-main">$${ord.total.toFixed(2)}</div>
        </div>
        <div class="col-sm-3 text-sm-end">
          <span class="badge ${ord.status === 'Delivered' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-primary'} px-3 py-1.5 rounded-3 fw-semibold">
            ${ord.status}
          </span>
        </div>
      </div>
      <hr class="border-color my-2.5">
      <div class="small">
        <div class="text-muted fw-semibold mb-1">Purchased Products:</div>
        <ul class="mb-0 text-muted list-unstyled">
          ${ord.items.map(it => `
            <li><i class="bi bi-dot"></i> ${it.title} <span class="fw-bold">x${it.quantity}</span> ($${it.price})</li>
          `).join('')}
        </ul>
      </div>
    </div>
  `).join('');
}

// ----------------------------------------------------
// PAGE 9: CHECKOUT PAGE
// ----------------------------------------------------
function renderCheckout(container) {
  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="page-fade-in text-center py-5">
        <i class="bi bi-cart-x text-muted fs-1 mb-3"></i>
        <h2 class="fw-bold">No Items to Checkout</h2>
        <p class="text-muted">Please add products to your cart before proceeding to checkout.</p>
        <a href="#/shop" class="btn btn-primary-gradient px-4 py-2">Go Shopping</a>
      </div>
    `;
    return;
  }

  // Pre-fill profile info if exists
  const defaultName = state.currentUser ? state.currentUser.name : '';
  const defaultEmail = state.currentUser ? state.currentUser.email : '';
  const defaultPhone = state.currentUser ? state.currentUser.phone : '';
  const defaultAddr = state.currentUser ? state.currentUser.address : '';
  const defaultCity = state.currentUser ? state.currentUser.city : '';
  const defaultZip = state.currentUser ? state.currentUser.zip : '';

  // Compute Order summary metrics
  let subtotal = 0;
  const itemsList = state.cart.map(item => {
    const p = state.products.find(prod => prod.id === item.productId);
    if (!p) return null;
    const itemTotal = p.price * item.quantity;
    subtotal += itemTotal;
    return {
      title: p.title,
      quantity: item.quantity,
      price: p.price,
      itemTotal
    };
  }).filter(Boolean);

  const tax = subtotal * 0.08;
  const shipping = subtotal > 100 ? 0 : 15.00;
  const total = subtotal + tax + shipping;

  container.innerHTML = `
    <div class="page-fade-in">
      <h2 class="fw-bold mb-1">Order Checkout</h2>
      <p class="text-muted mb-4">Complete your shipping and payment billing details</p>

      <div class="row g-4">
        <!-- Shipping Form & Payment Form -->
        <div class="col-lg-7">
          <form id="checkout-form">
            <!-- Section: Shipping Info -->
            <div class="card border-0 bg-card p-4 rounded-4 shadow-sm mb-4">
              <h5 class="fw-bold mb-4 text-main"><i class="bi bi-truck me-2 text-indigo"></i>Shipping Address</h5>
              
              <div class="row g-3">
                <div class="col-md-6">
                  <label for="ship-name" class="form-label text-muted small fw-semibold">Receiver Name</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="ship-name" value="${defaultName}" required>
                </div>
                <div class="col-md-6">
                  <label for="ship-phone" class="form-label text-muted small fw-semibold">Receiver Phone</label>
                  <input type="tel" class="form-control bg-transparent border-color shadow-none" id="ship-phone" value="${defaultPhone}" required>
                </div>
                <div class="col-md-12">
                  <label for="ship-address" class="form-label text-muted small fw-semibold">Street Address</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="ship-address" value="${defaultAddr}" required placeholder="Apartment, suite, street name">
                </div>
                <div class="col-md-8">
                  <label for="ship-city" class="form-label text-muted small fw-semibold">City</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="ship-city" value="${defaultCity}" required>
                </div>
                <div class="col-md-4">
                  <label for="ship-zip" class="form-label text-muted small fw-semibold">Zip Code</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="ship-zip" value="${defaultZip}" required>
                </div>
              </div>
            </div>

            <!-- Section: Payment Methods -->
            <div class="card border-0 bg-card p-4 rounded-4 shadow-sm">
              <h5 class="fw-bold mb-4 text-main"><i class="bi bi-credit-card me-2 text-indigo"></i>Select Payment Method</h5>

              <div class="d-flex gap-3 mb-4">
                <div class="form-check card bg-body border-color p-3 w-50 m-0 text-start" style="cursor: pointer;" id="pay-card-selector">
                  <div class="d-flex align-items-center">
                    <input class="form-check-input me-2 shadow-none" type="radio" name="paymentMethod" id="pay-credit" value="Credit Card" checked>
                    <label class="form-check-label fw-bold text-main" for="pay-credit" style="cursor: pointer;">
                      Credit / Debit Card
                    </label>
                  </div>
                </div>
                <div class="form-check card bg-body border-color p-3 w-50 m-0 text-start" style="cursor: pointer;" id="pay-paypal-selector">
                  <div class="d-flex align-items-center">
                    <input class="form-check-input me-2 shadow-none" type="radio" name="paymentMethod" id="pay-paypal" value="PayPal">
                    <label class="form-check-label fw-bold text-main" for="pay-paypal" style="cursor: pointer;">
                      PayPal
                    </label>
                  </div>
                </div>
              </div>

              <!-- Interactive Card Form -->
              <div id="payment-card-inputs">
                <div class="mb-3">
                  <label for="card-num" class="form-label text-muted small fw-semibold">Card Number</label>
                  <input type="text" class="form-control bg-transparent border-color shadow-none" id="card-num" placeholder="XXXX XXXX XXXX XXXX" required maxlength="19">
                </div>
                <div class="row g-3">
                  <div class="col-8">
                    <label for="card-expiry" class="form-label text-muted small fw-semibold">Expiration Date</label>
                    <input type="text" class="form-control bg-transparent border-color shadow-none" id="card-expiry" placeholder="MM/YY" required maxlength="5">
                  </div>
                  <div class="col-4">
                    <label for="card-cvv" class="form-label text-muted small fw-semibold">CVV Code</label>
                    <input type="text" class="form-control bg-transparent border-color shadow-none" id="card-cvv" placeholder="123" required maxlength="3">
                  </div>
                </div>
              </div>

              <!-- Mock PayPal Message -->
              <div id="payment-paypal-message" class="d-none">
                <div class="alert alert-info border-0 mb-0">
                  <i class="bi bi-info-circle me-1"></i> You will be redirected to PayPal's external portal to authenticate payment credentials upon clicking "Place Order".
                </div>
              </div>
            </div>

            <!-- Complete Order Action Button -->
            <button class="btn btn-primary-gradient w-100 py-3 rounded-3 mt-4 fw-bold fs-5 shadow-md" type="submit">Place Order & Pay $${total.toFixed(2)}</button>
          </form>
        </div>

        <!-- Checkout Side Order Review -->
        <div class="col-lg-5">
          <div class="card border-0 bg-card p-4 rounded-4 shadow-sm sticky-lg-top" style="top: 100px;">
            <h5 class="fw-bold mb-4 text-main">Review Your Order</h5>
            
            <div class="d-grid gap-3 mb-4" style="max-height: 250px; overflow-y: auto;">
              ${itemsList.map(it => `
                <div class="d-flex justify-content-between align-items-center small">
                  <div>
                    <span class="fw-semibold text-main text-truncate d-inline-block" style="max-width: 180px;">${it.title}</span>
                    <span class="text-muted small ms-1">x${it.quantity}</span>
                  </div>
                  <span class="text-main fw-bold">$${it.itemTotal.toFixed(2)}</span>
                </div>
              `).join('')}
            </div>

            <hr class="border-color my-3">

            <div class="d-grid gap-2 small mb-4">
              <div class="d-flex justify-content-between text-muted">
                <span>Subtotal</span>
                <span>$${subtotal.toFixed(2)}</span>
              </div>
              <div class="d-flex justify-content-between text-muted">
                <span>Tax (8%)</span>
                <span>$${tax.toFixed(2)}</span>
              </div>
              <div class="d-flex justify-content-between text-muted">
                <span>Shipping</span>
                <span>${shipping === 0 ? '<span class="text-success fw-semibold">FREE</span>' : '$' + shipping.toFixed(2)}</span>
              </div>
            </div>

            <hr class="border-color my-3">

            <div class="d-flex justify-content-between align-items-center">
              <span class="fw-bold text-main fs-5">Grand Total</span>
              <span class="fw-extrabold text-main fs-4">$${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Selector toggling
  const payCardSel = document.getElementById('pay-card-selector');
  const payPaySel = document.getElementById('pay-paypal-selector');
  const cardRadio = document.getElementById('pay-credit');
  const paypalRadio = document.getElementById('pay-paypal');
  
  const cardInputs = document.getElementById('payment-card-inputs');
  const paypalMessage = document.getElementById('payment-paypal-message');

  const cardNum = document.getElementById('card-num');
  const cardExpiry = document.getElementById('card-expiry');
  const cardCvv = document.getElementById('card-cvv');

  payCardSel.addEventListener('click', () => {
    cardRadio.checked = true;
    togglePaymentInputs(true);
  });
  payPaySel.addEventListener('click', () => {
    paypalRadio.checked = true;
    togglePaymentInputs(false);
  });

  function togglePaymentInputs(isCard) {
    if (isCard) {
      cardInputs.classList.remove('d-none');
      paypalMessage.classList.add('d-none');
      cardNum.setAttribute('required', 'true');
      cardExpiry.setAttribute('required', 'true');
      cardCvv.setAttribute('required', 'true');
    } else {
      cardInputs.classList.add('d-none');
      paypalMessage.classList.remove('d-none');
      cardNum.removeAttribute('required');
      cardExpiry.removeAttribute('required');
      cardCvv.removeAttribute('required');
    }
  }

  // Handle Checkout Submit
  document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();

    // Check payment credentials inputs if using card
    const selectedPay = document.querySelector('input[name="paymentMethod"]:checked').value;
    const addressStr = `${document.getElementById('ship-address').value}, ${document.getElementById('ship-city').value} - ${document.getElementById('ship-zip').value}`;
    const nameStr = document.getElementById('ship-name').value;

    const finalOrder = {
      id: "ORD-" + Math.floor(10000 + Math.random() * 90000),
      date: new Date().toISOString().split('T')[0],
      items: itemsList.map(it => ({ title: it.title, quantity: it.quantity, price: it.price })),
      total,
      shippingAddress: addressStr,
      receiverName: nameStr,
      paymentMethod: selectedPay,
      status: "Processing"
    };

    // Save order in state
    state.lastOrder = finalOrder;

    // Append order to active user profile
    if (state.currentUser) {
      if (!state.currentUser.orders) state.currentUser.orders = [];
      state.currentUser.orders.push(finalOrder);
      
      // Update session store & registered list
      localStorage.setItem('aeroshop_user', JSON.stringify(state.currentUser));
      const registered = JSON.parse(localStorage.getItem('aeroshop_registered_users')) || [];
      const idx = registered.findIndex(u => u.email === state.currentUser.email);
      if (idx > -1) {
        registered[idx] = state.currentUser;
        localStorage.setItem('aeroshop_registered_users', JSON.stringify(registered));
      }
    } else {
      // Guest Checkout - save in anonymous session
      let guestOrders = JSON.parse(localStorage.getItem('aeroshop_guest_orders')) || [];
      guestOrders.push(finalOrder);
      localStorage.setItem('aeroshop_guest_orders', JSON.stringify(guestOrders));
    }

    // Reset shopping cart
    state.cart = [];
    localStorage.removeItem('aeroshop_cart');
    syncBadges();

    // Navigate to Order Success page
    navigate('#/order-success');
  });
}

// ----------------------------------------------------
// PAGE 10: ORDER SUCCESS PAGE
// ----------------------------------------------------
function renderOrderSuccess(container) {
  const ord = state.lastOrder || {
    id: "ORD-SAMPLE",
    date: new Date().toISOString().split('T')[0],
    total: 219.99,
    receiverName: "Jane Doe",
    shippingAddress: "123 Main St, Tech City, 94016",
    paymentMethod: "Credit Card"
  };

  container.innerHTML = `
    <div class="page-fade-in text-center py-5 d-flex justify-content-center">
      <div class="card border-0 bg-card rounded-4 p-4 p-md-5 shadow-md w-100" style="max-width: 580px;">
        
        <!-- Animated Checkmark -->
        <div class="success-checkmark">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" style="width: 80px; height: 80px;">
            <circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        </div>

        <h2 class="fw-bold mb-2">Order Confirmed!</h2>
        <p class="text-muted mb-4">Thank you for your purchase. We are preparing your order for shipment.</p>

        <!-- Receipt breakdown details -->
        <div class="bg-body border-color rounded-4 p-4 text-start mb-4">
          <h6 class="fw-bold border-bottom border-color pb-2 mb-3 text-main">Receipt Summary</h6>
          
          <div class="row g-2 mb-2 small text-muted">
            <div class="col-5">Order ID</div>
            <div class="col-7 text-end fw-bold text-main">${ord.id}</div>
            
            <div class="col-5">Order Date</div>
            <div class="col-7 text-end text-main">${ord.date}</div>

            <div class="col-5">Payment Method</div>
            <div class="col-7 text-end text-main">${ord.paymentMethod}</div>
            
            <div class="col-5">Ship To</div>
            <div class="col-7 text-end text-main">${ord.receiverName}</div>
            
            <div class="col-5">Delivery Address</div>
            <div class="col-7 text-end text-main text-truncate" title="${ord.shippingAddress}">${ord.shippingAddress}</div>
          </div>
          
          <hr class="border-color my-3">
          
          <div class="d-flex justify-content-between align-items-center">
            <span class="fw-bold text-main">Amount Paid</span>
            <span class="fw-extrabold text-success fs-5">$${ord.total.toFixed(2)}</span>
          </div>
        </div>

        <div class="d-grid gap-2">
          <a href="#/shop" class="btn btn-primary-gradient py-3 rounded-3 fw-bold">Continue Shopping Catalog</a>
          <a href="#/profile" class="btn btn-outline-custom py-2.5 rounded-3 fw-semibold">Track in Order History</a>
        </div>
      </div>
    </div>
  `;
}

// ----------------------------------------------------
// PAGE: 404 FALLBACK PAGE
// ----------------------------------------------------
function render404(container) {
  container.innerHTML = `
    <div class="page-fade-in text-center py-5">
      <i class="bi bi-exclamation-triangle-fill text-warning display-1 mb-4"></i>
      <h1 class="fw-bold text-main">404 - Page Not Found</h1>
      <p class="text-muted lead mb-4">The directory page you are looking for does not exist or has been relocated.</p>
      <a href="#/" class="btn btn-primary-gradient px-4 py-2.5 rounded-3">Return to Safety (Home)</a>
    </div>
  `;
}
