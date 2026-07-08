/* ============================================================
   AURUM — Application Engine
   Objects of Enduring Desire
   ============================================================ */

'use strict';

/* ── STORE ── */
/**
 * Store module for centralized state management with pub/sub pattern.
 * Manages cart, wishlist, and recently viewed items with localStorage persistence.
 * @namespace Store
 */
const Store = (() => {
  /**
   * Internal state object
   * @private
   * @type {Object}
   * @property {Array} cart - Shopping cart items
   * @property {Array} wishlist - Wishlist items
   * @property {Array} recentlyViewed - Recently viewed products
   */
  let _state = {
    cart: JSON.parse(localStorage.getItem('aurum_cart') || '[]'),
    wishlist: JSON.parse(localStorage.getItem('aurum_wishlist') || '[]'),
    recentlyViewed: JSON.parse(localStorage.getItem('aurum_recent') || '[]'),
  };
  /**
   * Array of subscriber functions
   * @private
   * @type {Array<Function>}
   */
  const _listeners = [];
  /**
   * Persist state to localStorage and notify subscribers
   * @private
   */
  const persist = () => {
    localStorage.setItem('aurum_cart',    JSON.stringify(_state.cart));
    localStorage.setItem('aurum_wishlist', JSON.stringify(_state.wishlist));
    localStorage.setItem('aurum_recent',   JSON.stringify(_state.recentlyViewed));
    _listeners.forEach(fn => fn(_state));
  };
  return {
    /**
     * Get current state
     * @returns {Object} Current state object
     */
    get: () => _state,
    /**
     * Subscribe to state changes
     * @param {Function} fn - Callback function to execute on state change
     */
    subscribe: (fn) => _listeners.push(fn),
    /**
     * Add product to cart
     * @param {Object} product - Product object to add
     * @param {string} product.id - Product ID
     * @param {string} product.variant - Product variant
     * @param {number} [product.qty=1] - Quantity to add
     * @returns {boolean} True if added successfully
     */
    addToCart(product) {
      const existing = _state.cart.find(i => i.id === product.id && i.variant === product.variant);
      if (existing) existing.qty += product.qty || 1;
      else _state.cart.push({ ...product, qty: product.qty || 1 });
      persist(); return true;
    },
    /**
     * Remove item from cart
     * @param {string} id - Product ID
     * @param {string} variant - Product variant
     */
    removeFromCart(id, variant) {
      _state.cart = _state.cart.filter(i => !(i.id === id && i.variant === variant));
      persist();
    },
    /**
     * Update item quantity in cart
     * @param {string} id - Product ID
     * @param {string} variant - Product variant
     * @param {number} delta - Quantity change (positive or negative)
     */
    updateQty(id, variant, delta) {
      const item = _state.cart.find(i => i.id === id && i.variant === variant);
      if (item) { item.qty = Math.max(1, item.qty + delta); persist(); }
    },
    /**
     * Toggle product in wishlist
     * @param {Object} product - Product object to toggle
     * @param {string} product.id - Product ID
     * @returns {boolean} True if added, false if removed
     */
    toggleWishlist(product) {
      const idx = _state.wishlist.findIndex(i => i.id === product.id);
      if (idx > -1) _state.wishlist.splice(idx, 1);
      else _state.wishlist.push(product);
      persist(); return idx === -1;
    },
    /**
     * Check if product is in wishlist
     * @param {string} id - Product ID
     * @returns {boolean} True if product is wishlisted
     */
    isWishlisted: (id) => _state.wishlist.some(i => i.id === id),
    /**
     * Add product to recently viewed
     * @param {Object} product - Product object to add
     * @param {string} product.id - Product ID
     */
    addRecentlyViewed(product) {
      _state.recentlyViewed = [product, ..._state.recentlyViewed.filter(i => i.id !== product.id)].slice(0, 8);
      persist();
    },
    /**
     * Calculate cart total
     * @returns {number} Total cart value
     */
    cartTotal: () => _state.cart.reduce((s, i) => s + (i.price * i.qty), 0),
    /**
     * Get cart item count
     * @returns {number} Total number of items in cart
     */
    cartCount: () => _state.cart.reduce((s, i) => s + i.qty, 0),
    /**
     * Clear all items from cart
     */
    clearCart() { _state.cart = []; persist(); },
  };
})();

/* ── PRODUCTS DATA ── */
const PRODUCTS = [
  {
    id: 'AUR-F01', category: 'fragrance', badge: 'Bestseller',
    name: 'Oud Impérial',
    subtitle: 'An intoxicating meditation on ancient resin and sacred wood.',
    price: 285, originalPrice: null,
    sizes: ['30ml', '50ml', '100ml'],
    colors: [],
    img: 'assets/images/product_fragrance.jpg',
    placeholder: 'fragrance',
    description: 'A bold opening of smoked oud gives way to an accord of aged sandalwood and warm amber. The dry-down is an intimate signature that endures for hours, even days, on skin and fabric.',
    ingredients: 'Alcohol Denat., Parfum, Aqua, Benzyl Salicylate.',
    origin: 'Crafted in Grasse, France.',
    tags: ['fragrance', 'bestseller', 'new'],
    rating: 4.9, reviews: 312,
    featured: true,
  },
  {
    id: 'AUR-L01', category: 'leather', badge: null,
    name: 'Card Folio',
    subtitle: 'Full-grain cognac leather. Hand-stitched by artisans in Florence.',
    price: 195, originalPrice: null,
    sizes: [],
    colors: ['#b8956a', '#1a1a18', '#2a5a40'],
    img: 'assets/images/product_leather.jpg',
    placeholder: 'leather',
    description: 'Each Card Folio is individually cut from a single hide of full-grain leather. The natural grain and slight variation in tone is what makes each piece entirely unique. It will age beautifully with daily use.',
    ingredients: 'Full-grain Italian calfskin, linen thread, brass rivets.',
    origin: 'Handmade in Florence, Italy.',
    tags: ['leather', 'bestseller'],
    rating: 4.8, reviews: 189,
    featured: true,
  },
  {
    id: 'AUR-C01', category: 'ceramic', badge: 'New',
    name: 'Wabi Vessel',
    subtitle: 'Hand-thrown stoneware. Each piece is singular.',
    price: 320, originalPrice: null,
    sizes: ['Small', 'Medium', 'Large'],
    colors: [],
    img: 'assets/images/product_ceramic.jpg',
    placeholder: 'ceramic',
    description: 'Our Wabi Vessels are thrown by hand in our studio in Kyoto, using locally sourced clay. The natural cracking and variation in glaze is intentional — an embrace of imperfection as the highest form of beauty.',
    ingredients: 'Kyoto stoneware, natural ash glaze.',
    origin: 'Crafted in Kyoto, Japan.',
    tags: ['ceramic', 'new', 'artisan'],
    rating: 5.0, reviews: 67,
    featured: true,
  },
  {
    id: 'AUR-CA01', category: 'candle', badge: null,
    name: 'Bergamot Noir',
    subtitle: 'Pure beeswax. 60-hour burn. A room transformed.',
    price: 125, originalPrice: 155,
    sizes: ['200g', '350g'],
    colors: ['#f5f0e8', '#1a1a18', '#c9a84c'],
    img: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', placeholder: 'candle',
    description: 'Bergamot Noir opens with the bright clarity of Calabrian bergamot, deepening into a warm base of vetiver and black musk. Hand-poured into a matte concrete vessel that becomes a permanent object once the candle is spent.',
    ingredients: 'Pure beeswax, essential oils, cotton wick.',
    origin: 'Hand-poured in London, UK.',
    tags: ['candle', 'sale'],
    rating: 4.7, reviews: 445,
    featured: true,
  },
  {
    id: 'AUR-W01', category: 'wine', badge: 'Limited',
    name: 'Reserve Cabernet',
    subtitle: 'Aged in French oak. Bold, structured, unforgettable.',
    price: 185, originalPrice: null,
    sizes: ['750ml', '1.5L Magnum'],
    colors: [],
    img: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', placeholder: 'wine',
    description: 'Our Reserve Cabernet Sauvignon is meticulously crafted from low-yield vines, ensuring exceptional concentration and depth. Aged for 24 months in new French oak barrels, it offers notes of dark blackberry, crushed violet, and a hint of espresso, culminating in a velvety, lingering finish.',
    ingredients: '100% Cabernet Sauvignon grapes, sulfites.',
    origin: 'Bottled in Napa Valley, California.',
    tags: ['wine', 'limited'],
    rating: 4.9, reviews: 93,
    featured: false,
  },
  {
    id: 'AUR-T01', category: 'tote', badge: null,
    name: 'Canvas Shopper',
    subtitle: 'Heavyweight organic cotton. Everyday utility.',
    price: 175, originalPrice: null,
    sizes: ['Standard'],
    colors: ['#b8956a', '#1a1a18'],
    img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', placeholder: 'tote',
    description: 'Our Canvas Shopper is constructed from a structured, heavyweight organic cotton canvas. Featuring reinforced woven straps and an interior slip pocket, it marries rugged utility with an elegant, minimalist form.',
    ingredients: '100% Organic cotton canvas, reinforced stitching.',
    origin: 'Crafted in Portugal.',
    tags: ['tote', 'artisan'],
    rating: 4.8, reviews: 201,
    featured: false,
  },
];

const JOURNAL_POSTS = [
  { id: 1, slug: 'the-art-of-slowness', category: 'Perspective', date: 'June 2026', title: 'The Art of Slowness — Why Less Is the Ultimate Luxury', excerpt: 'In an age of instant gratification, choosing to move with intention has become the most radical act of self-possession.', featured: true },
  { id: 2, slug: 'minimalist-living', category: 'Interiors', date: 'May 2026', title: 'Minimalist Living — Designing the Modern Sanctuary', excerpt: 'We explore the art of creating spaces that breathe, focusing on neutral palettes, natural textures, and the curation of objects that matter.', featured: false },
  { id: 3, slug: 'urban-movement', category: 'Style', date: 'April 2026', title: 'Urban Movement — The Evolution of the Luxury Sneaker', excerpt: 'How athletic silhouettes transcended their origins to become the cornerstone of modern, sophisticated street style.', featured: false },
  { id: 4, slug: 'capsule-wardrobe', category: 'Editorial', date: 'March 2026', title: 'The Capsule Wardrobe — Curating Essentials', excerpt: 'A considered approach to building a timeless closet. Finding beauty in repetition and investing in pieces that endure season after season.', featured: false },
  { id: 5, slug: 'everyday-canvas', category: 'Process', date: 'February 2026', title: 'Everyday Canvas — The Making of our Shopper Tote', excerpt: 'From sourcing the perfect heavyweight organic cotton to the final reinforced stitch, discover the meticulous process behind our newest utilitarian object.', featured: false },
];

/* ── CURSOR ── */
const Cursor = (() => {
  const el = document.getElementById('cursor');
  if (!el) return;
  const dot  = el.querySelector('.cursor__dot');
  const ring = el.querySelector('.cursor__ring');
  let mx = -100, my = -100, rx = -100, ry = -100;
  const update = () => {
    dot.style.transform  = `translate(calc(${mx}px - 50%), calc(${my}px - 50%))`;
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    ring.style.transform = `translate(calc(${rx}px - 50%), calc(${ry}px - 50%))`;
    requestAnimationFrame(update);
  };
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  document.addEventListener('mousedown', () => el.classList.add('cursor--click'));
  document.addEventListener('mouseup',   () => el.classList.remove('cursor--click'));
  const hoverTargets = 'a, button, [role="button"], input, select, textarea, .product-card, .lookbook-item, .journal-card';
  document.body.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) el.classList.add('cursor--hover');
  });
  document.body.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) el.classList.remove('cursor--hover');
  });
  requestAnimationFrame(update);
})();

/* ── ROUTER ── */
/**
 * Router module for hash-based SPA routing with page transitions.
 * @namespace Router
 */
const Router = (() => {
  /**
   * Route mapping object
   * @private
   * @type {Object}
   */
  const routes = {
    '/':            renderHome,
    '/collection':  renderCollection,
    '/product':     renderProduct,
    '/cart':        renderCartPage,
    '/checkout':    renderCheckout,
    '/success':     renderSuccess,
    '/wishlist':    renderWishlist,
    '/about':       renderAbout,
    '/lookbook':    renderLookbook,
    '/journal':     renderJournal,
    '/search':      renderSearch,
    '/contact':     renderContact,
    '':             renderHome,
  };
  const app = document.getElementById('app');
  const footer = document.getElementById('mainFooter');
  const transition = document.getElementById('pageTransition');
  let currentPath = '';

  /**
   * Navigate to a route with optional transition
   * @param {string} path - Route path with optional query string
   * @param {boolean} [skipTransition=false] - Skip page transition animation
   */
  const navigate = (path, skipTransition = false) => {
    const [route, queryStr] = path.split('?');
    const params = new URLSearchParams(queryStr || '');
    if (route === currentPath && !params.toString()) return;
    currentPath = route;
    if (skipTransition) { doRender(route, params); return; }
    transition.classList.add('is-entering');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      doRender(route, params);
      transition.classList.remove('is-entering');
      transition.classList.add('is-leaving');
      setTimeout(() => { transition.classList.remove('is-leaving'); }, 700);
    }, 450);
  };

  /**
   * Render the page content for a route
   * @private
   * @param {string} route - Route path
   * @param {URLSearchParams} params - Query parameters
   */
  const doRender = (route, params) => {
    const fn = routes[route] || render404;
    app.innerHTML = '';
    fn(app, params);
    updateNav(route);
    initRevealAnimations();
    updateBadges();
    footer.style.display = route === '/success' ? 'none' : '';
  };

  /**
   * Update navigation state based on current route
   * @private
   * @param {string} route - Current route path
   */
  const updateNav = (route) => {
    const nav = document.getElementById('mainNav');
    const darkPages = ['/', '/lookbook', '/about'];
    nav.classList.toggle('dark', darkPages.includes(route));
    document.querySelectorAll('.nav__link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === route.slice(1));
    });
  };

  window.addEventListener('hashchange', () => { navigate(window.location.hash.slice(1) || '/'); });
  document.addEventListener('click', e => {
    const link = e.target.closest('[href^="#/"]');
    if (link) { e.preventDefault(); const path = link.getAttribute('href').slice(1); window.location.hash = path; closeMenu(); closeCart(); }
  });

  return {
    /**
     * Navigate to a route
     * @param {string} path - Route path
     * @param {boolean} [skipTransition] - Skip transition
     */
    navigate,
    /**
     * Initialize router on page load
     */
    init: () => navigate(window.location.hash.slice(1) || '/', true),
    /**
     * Get current route path
     * @returns {string} Current route
     */
    current: () => currentPath,
  };
})();

/* ── NAV SCROLL ── */
const NavScroll = (() => {
  const nav = document.getElementById('mainNav');
  let last = 0;
  const check = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 20);
    last = y;
  };
  window.addEventListener('scroll', check, { passive: true });
  check();
})();

/* ── MOBILE MENU ── */
const menuBtn     = document.getElementById('menuBtn');
const mobileMenu  = document.getElementById('mobileMenu');
const menuOverlay = document.getElementById('menuOverlay');

const closeMenu = () => {
  mobileMenu.classList.remove('open');
  menuOverlay.classList.remove('visible');
  menuBtn.classList.remove('active');
  menuBtn.setAttribute('aria-expanded', 'false');
};
const openMenu = () => {
  mobileMenu.classList.add('open');
  menuOverlay.classList.add('visible');
  menuBtn.classList.add('active');
  menuBtn.setAttribute('aria-expanded', 'true');
};
menuBtn.addEventListener('click', () => mobileMenu.classList.contains('open') ? closeMenu() : openMenu());
menuOverlay.addEventListener('click', closeMenu);
document.querySelectorAll('.mobile-menu__link').forEach((link, i) => {
  link.style.setProperty('--i', i);
});

/* ── SEARCH OVERLAY ── */
const searchOverlay = document.getElementById('searchOverlay');
const searchInput   = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const searchBtn     = document.getElementById('searchBtn');
const searchClose   = document.getElementById('searchClose');

const openSearch = () => {
  searchOverlay.classList.add('open');
  setTimeout(() => searchInput.focus(), 200);
};
const closeSearch = () => { searchOverlay.classList.remove('open'); searchInput.value = ''; searchResults.innerHTML = ''; };
searchBtn.addEventListener('click', openSearch);
searchClose.addEventListener('click', closeSearch);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSearch(); closeMenu(); closeCart(); } if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openSearch(); } });

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { searchResults.innerHTML = ''; return; }
  const results = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q));
  if (!results.length) { searchResults.innerHTML = '<p style="opacity:.4;font-size:.875rem">No results found.</p>'; return; }
  searchResults.innerHTML = results.map(p => `
    <a href="#/product?id=${p.id}" class="search-result-item" tabindex="0">
      <div class="search-result-img product-placeholder product-placeholder--${p.placeholder}"></div>
      <div class="search-result-info">
        <div class="search-result-name">${p.name}</div>
        <div class="search-result-price">$${p.price}</div>
      </div>
    </a>
  `).join('');
});

document.querySelectorAll('.search-overlay__tag').forEach(tag => {
  tag.addEventListener('click', () => { searchInput.value = tag.textContent; searchInput.dispatchEvent(new Event('input')); });
});

/* ── CART DRAWER ── */
const cartDrawer  = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartBtn     = document.getElementById('cartBtn');
const cartClose   = document.getElementById('cartClose');

const openCart = () => {
  renderCartDrawer();
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('visible');
};
const closeCart = () => {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('visible');
};
cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
document.getElementById('checkoutBtn').addEventListener('click', () => { closeCart(); window.location.hash = '/checkout'; });
document.getElementById('continueShoppingBtn').addEventListener('click', closeCart);
document.getElementById('cartShopLink')?.addEventListener('click', closeCart);

const renderCartDrawer = () => {
  const { cart } = Store.get();
  const empty = document.getElementById('cartEmpty');
  const items = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  const subtotal = document.getElementById('cartSubtotal');
  const isEmpty = cart.length === 0;
  empty.style.display = isEmpty ? 'flex' : 'none';
  items.style.display = isEmpty ? 'none' : 'flex';
  footer.style.display = isEmpty ? 'none' : 'flex';
  if (!isEmpty) {
    items.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}" data-variant="${item.variant || ''}">
        <div class="cart-item__img" style="background: url('${item.img}') center/cover no-repeat;"></div>
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name}</div>
          <div class="cart-item__variant">${item.variant || ''}</div>
          <div class="cart-item__controls">
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn" data-action="dec" aria-label="Decrease quantity">−</button>
              <span class="cart-item__qty-num">${item.qty}</span>
              <button class="cart-item__qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
            </div>
            <div class="cart-item__price">$${(item.price * item.qty).toFixed(0)}</div>
          </div>
          <button class="cart-item__remove" data-action="remove">Remove</button>
        </div>
      </div>
    `).join('');
    subtotal.textContent = `$${Store.cartTotal().toFixed(0)}`;
    items.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('[data-id]');
        const id = card.dataset.id; const variant = card.dataset.variant;
        const action = btn.dataset.action;
        if (action === 'inc') Store.updateQty(id, variant, 1);
        if (action === 'dec') Store.updateQty(id, variant, -1);
        if (action === 'remove') Store.removeFromCart(id, variant);
        renderCartDrawer();
      });
    });
  }
};

/* ── UPDATE BADGES ── */
const updateBadges = () => {
  const cartCount = Store.cartCount();
  const wishCount = Store.get().wishlist.length;
  const cartBadge = document.getElementById('cartBadge');
  const wishBadge = document.getElementById('wishlistBadge');
  cartBadge.textContent = cartCount;
  cartBadge.classList.toggle('visible', cartCount > 0);
  wishBadge.textContent = wishCount;
  wishBadge.classList.toggle('visible', wishCount > 0);
};
Store.subscribe(updateBadges);
document.getElementById('wishlistBtn').addEventListener('click', () => { window.location.hash = '/wishlist'; });
document.getElementById('footerNewsletterForm').addEventListener('submit', e => { e.preventDefault(); showToast('You\'re on the list. Welcome to AURUM.'); e.target.reset(); });

/* ── TOAST ── */
/**
 * Display a toast notification message
 * @param {string} msg - Message to display
 * @param {string} [type='default'] - Toast type ('default' or 'success')
 */
const showToast = (msg, type = 'default') => {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.style.cssText = `
    position:fixed; bottom:32px; left:50%; transform:translateX(-50%) translateY(20px);
    background:${type === 'success' ? 'var(--emerald)' : 'var(--charcoal)'};
    color:var(--ivory); padding:14px 28px; border-radius:100px;
    font-size:.8rem; letter-spacing:.08em; z-index:9999;
    box-shadow:var(--shadow-lg); white-space:nowrap;
    opacity:0; transition:all 400ms cubic-bezier(.16,1,.3,1);
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateX(-50%) translateY(0)'; });
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(-50%) translateY(10px)'; setTimeout(() => toast.remove(), 400); }, 3000);
};

/* ── REVEAL ANIMATIONS ── */
/**
 * Initialize scroll-triggered reveal animations using Intersection Observer
 */
const initRevealAnimations = () => {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
};

/* ── PRODUCT CARD BUILDER ── */
/**
 * Build HTML for a product card
 * @param {Object} product - Product object
 * @param {string} product.id - Product ID
 * @param {string} product.name - Product name
 * @param {string} product.category - Product category
 * @param {number} product.price - Product price
 * @param {number} [product.originalPrice] - Original price for sale items
 * @param {string} [product.badge] - Product badge (New, Bestseller, etc.)
 * @param {Array} [product.colors] - Available colors
 * @param {string} [product.img] - Product image URL
 * @param {string} product.placeholder - Placeholder type if no image
 * @param {Object} [options] - Additional options
 * @param {number} [options.delay=0] - Animation delay index
 * @returns {string} HTML string for product card
 */
const buildProductCard = (product, options = {}) => {
  const isWished = Store.isWishlisted(product.id);
  const imgHtml = product.img
    ? `<img src="${product.img}" alt="${product.name}" class="product-card__img" loading="lazy" />`
    : `<div class="product-card__img product-placeholder product-placeholder--${product.placeholder}"></div>`;
  const salePercent = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : null;
  return `
    <article class="product-card reveal reveal-delay-${options.delay || 0}" data-product-id="${product.id}" tabindex="0" role="article">
      <div class="product-card__media">
        ${imgHtml}
        ${product.badge ? `<span class="product-card__badge">${product.badge}</span>` : ''}
        ${salePercent ? `<span class="product-card__badge" style="background:var(--emerald);color:var(--ivory)">−${salePercent}%</span>` : ''}
        <button class="product-card__wishlist ${isWished ? 'active' : ''}" data-wishlist="${product.id}" aria-label="${isWished ? 'Remove from wishlist' : 'Add to wishlist'}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="${isWished ? 'var(--gold)' : 'none'}" stroke="${isWished ? 'var(--gold)' : 'currentColor'}" stroke-width="1.5" aria-hidden="true"><path d="M8 13.5S2 9.5 2 5.5a3.5 3.5 0 0 1 6-2.4 3.5 3.5 0 0 1 6 2.4c0 4-6 8-6 8Z"/></svg>
        </button>
        <div class="product-card__hover">
          <button class="product-card__quick-add" data-quick-add="${product.id}" aria-label="Quick add ${product.name} to cart">Quick Add</button>
        </div>
      </div>
      <div class="product-card__info">
        <div class="product-card__category">${product.category}</div>
        <a href="#/product?id=${product.id}" class="product-card__name" tabindex="-1">${product.name}</a>
        <div class="product-card__price">
          ${product.originalPrice ? `<span class="product-card__price-original">$${product.originalPrice}</span>` : ''}
          $${product.price}
        </div>
        ${product.colors.length ? `<div class="product-card__colors">${product.colors.map(c => `<div class="product-card__color" style="background:${c}" title="${c}"></div>`).join('')}</div>` : ''}
      </div>
    </article>
  `;
};

/* ── PRODUCT CARD INTERACTIONS ── */
const initProductCards = (container) => {
  container.querySelectorAll('[data-wishlist]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const product = PRODUCTS.find(p => p.id === btn.dataset.wishlist);
      if (!product) return;
      const added = Store.toggleWishlist(product);
      const svg = btn.querySelector('svg');
      if (added) {
        svg.setAttribute('fill', 'var(--gold)'); svg.setAttribute('stroke', 'var(--gold)');
        btn.classList.add('active'); showToast(`Added to Wishlist — ${product.name}`, 'success');
      } else {
        svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor');
        btn.classList.remove('active'); showToast(`Removed from Wishlist`);
      }
      updateBadges();
    });
  });
  container.querySelectorAll('[data-quick-add]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const product = PRODUCTS.find(p => p.id === btn.dataset.quickAdd);
      if (!product) return;
      const variant = product.sizes[0] || product.colors[0] || '';
      Store.addToCart({ ...product, variant, qty: 1 });
      showToast(`Added — ${product.name}`, 'success');
      updateBadges();
    });
  });
  container.querySelectorAll('[data-product-id]').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      const id = card.dataset.productId;
      window.location.hash = `/product?id=${id}`;
    });
  });
};

/* ── LOOKBOOK PLACEHOLDER IMAGES (CSS art) ── */
const LOOKBOOK_STYLES = [
  "background: url('https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') center/cover no-repeat",
  "background: url('https://images.unsplash.com/photo-1595341888016-a392ef81b7de?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') center/cover no-repeat",
  "background: url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') center/cover no-repeat",
  "background: url('https://images.unsplash.com/photo-1544816155-12df9643f363?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') center/cover no-repeat",
  "background: url('https://images.unsplash.com/photo-1603006905003-be475563bc59?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') center/cover no-repeat",
];
const lookbookLabels = ['Oud Impérial Campaign', 'Object & Craft', 'The Green Room', 'Autumn — Maison AURUM'];

/* ============================================================
   PAGE RENDERERS
   ============================================================ */

/* ── HOMEPAGE ── */
function renderHome(app) {
  app.className = 'page-home';
  app.innerHTML = `
    <!-- HERO -->
    <section class="hero" aria-label="AURUM hero">
      <div class="hero__bg">
        <img src="assets/images/hero_product.jpg" alt="AURUM No.1 — hero product" class="hero__bg-img" />
        <div class="hero__noise" aria-hidden="true"></div>
        <div class="hero__gradient" aria-hidden="true"></div>
      </div>
      <div class="hero__content container">
        <div class="hero__label">New Collection — SS26</div>
        <h1 class="hero__title">
          <span class="hero__title-line"><span class="hero__title-word">Objects</span></span>
          <span class="hero__title-line"><span class="hero__title-word">of</span> <span class="hero__title-word">Enduring</span></span>
          <span class="hero__title-line"><span class="hero__title-word">Desire.</span></span>
        </h1>
        <p class="hero__sub">A curated house of rare, handcrafted objects — made to be kept forever.</p>
        <div class="hero__actions">
          <a href="#/collection" class="btn btn--gold btn--lg">Explore Collection</a>
          <a href="#/about" class="btn btn--ghost-light btn--lg">Our Maison</a>
        </div>
      </div>
      <div class="hero__scroll" aria-hidden="true">
        <div class="hero__scroll-line"></div>
        <span>Scroll</span>
      </div>
    </section>

    <!-- MARQUEE -->
    <div class="marquee-section" aria-hidden="true">
      <div class="marquee">
        <div class="marquee__track">
          ${['Handcrafted', 'Artisanal', 'Timeless', 'Curated', 'Rare', 'Handcrafted', 'Artisanal', 'Timeless', 'Curated', 'Rare'].map(w => `
            <div class="marquee__item"><span class="marquee__text">${w}</span><span class="marquee__dot"></span></div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- FEATURED COLLECTION -->
    <section class="featured" aria-labelledby="featured-title">
      <div class="container">
        <div class="featured__header reveal">
          <span class="section-label">The Collection</span>
          <h2 class="section-title section-title--md" id="featured-title">Objets d'Exception</h2>
        </div>
        <div class="featured__grid" id="featuredGrid">
          ${PRODUCTS.filter(p => p.featured).map((p, i) => buildProductCard(p, { delay: i + 1 })).join('')}
        </div>
        <div style="text-align:center;margin-top:var(--space-12)">
          <a href="#/collection" class="btn btn--ghost btn--lg reveal reveal-delay-3">View All Objects</a>
        </div>
      </div>
    </section>

    <!-- EDITORIAL -->
    <section class="editorial" aria-labelledby="editorial-title">
      <div class="container editorial__inner">
        <div class="editorial__media reveal-left">
          <img src="assets/images/lifestyle.jpg" alt="AURUM lifestyle — woman in minimal interior" class="editorial__media-img" loading="lazy" />
          <div class="editorial__media-overlay" aria-hidden="true"></div>
          <span class="editorial__media-caption">Maison AURUM, SS26</span>
        </div>
        <div class="editorial__content reveal-right">
          <span class="section-label" style="color:rgba(245,240,232,.4)">Our Philosophy</span>
          <h2 class="editorial__tagline" id="editorial-title">
            We make things<br><em>meant to last</em><br>a lifetime.
          </h2>
          <p class="editorial__body">AURUM was founded on a single belief: that the objects we surround ourselves with should be worthy of us. Each piece is conceived slowly, made carefully, and designed to age into something even more beautiful.</p>
          <div class="editorial__stat">
            <div class="editorial__stat-item"><span class="editorial__stat-num">12+</span><span class="editorial__stat-label">Artisan Partners</span></div>
            <div class="editorial__stat-item"><span class="editorial__stat-num">6</span><span class="editorial__stat-label">Countries</span></div>
            <div class="editorial__stat-item"><span class="editorial__stat-num">∞</span><span class="editorial__stat-label">Year Guarantee</span></div>
          </div>
          <a href="#/about" class="btn btn--ghost-light">Discover Our Story</a>
        </div>
      </div>
    </section>

    <!-- LOOKBOOK STRIP -->
    <section class="lookbook-strip" aria-labelledby="lookbook-strip-title">
      <div class="container">
        <div class="lookbook-strip__header reveal">
          <span class="section-label" style="color:rgba(245,240,232,.4)">SS26 Campaign</span>
          <h2 class="section-title section-title--md text-ivory" id="lookbook-strip-title">The Lookbook</h2>
        </div>
        <div class="lookbook-strip__grid">
          ${LOOKBOOK_STYLES.map((style, i) => `
            <a href="#/lookbook" class="lookbook-item reveal reveal-delay-${i + 1}" style="display:block">
              <div class="lookbook-item__bg" style="${style};width:100%;height:100%"></div>
              <div class="lookbook-item__overlay">
                <span class="lookbook-item__label">${lookbookLabels[i]}</span>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- TESTIMONIALS -->
    <section class="testimonials" aria-labelledby="testimonials-title">
      <div class="container">
        <div class="testimonials__header reveal">
          <span class="section-label">What They Say</span>
          <h2 class="section-title section-title--md" id="testimonials-title">Written in Devotion</h2>
        </div>
        <div class="testimonials__grid">
          ${[
            { text: '"The Oud Impérial is unlike anything I\'ve worn. It\'s not a perfume — it\'s a second skin. I receive compliments weeks after wearing it."', name: 'Amélie D.', location: 'Paris' },
            { text: '"My Wabi Vessel sits on my desk every day. I pick it up and feel something I can only describe as peace. Extraordinary craftsmanship."', name: 'Taro K.', location: 'Tokyo' },
            { text: '"The Card Folio is the most beautiful object I own. I\'ve carried it every day for two years and it only gets more beautiful."', name: 'James W.', location: 'London' },
          ].map((t, i) => `
            <div class="testimonial-card reveal reveal-delay-${i + 1}">
              <div class="testimonial-card__stars">${'★'.repeat(5).split('').map(s => `<span class="testimonial-card__star">${s}</span>`).join('')}</div>
              <p class="testimonial-card__text">${t.text}</p>
              <div class="testimonial-card__author">
                <div class="testimonial-card__avatar">${t.name[0]}</div>
                <div><div class="testimonial-card__name">${t.name}</div><div class="testimonial-card__location">${t.location}</div></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- PACKAGING FEATURE -->
    <section style="padding:var(--space-24) 0;background:var(--charcoal)">
      <div class="container">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-12);align-items:center">
          <div class="reveal-left">
            <div style="border-radius:var(--radius-xl);overflow:hidden;aspect-ratio:4/3">
              <img src="assets/images/packaging.jpg" alt="AURUM gift packaging" style="width:100%;height:100%;object-fit:cover" loading="lazy" />
            </div>
          </div>
          <div class="reveal-right" style="color:var(--ivory)">
            <span class="section-label" style="color:rgba(245,240,232,.4)">Gifting</span>
            <h2 class="section-title section-title--md" style="color:var(--ivory);margin-bottom:var(--space-6)">The Art of<br><em style="color:var(--gold);font-style:italic">Giving.</em></h2>
            <p class="section-body" style="color:rgba(245,240,232,.6);margin-bottom:var(--space-8)">Every AURUM order arrives wrapped in our signature charcoal boxes, sealed with hand-tied gold ribbon. A complete ritual — from the first touch of the package to the last reveal.</p>
            <a href="#/collection" class="btn btn--ghost-light">Shop Gifts</a>
          </div>
        </div>
      </div>
    </section>

    <!-- NEWSLETTER -->
    <section class="newsletter" aria-labelledby="newsletter-title">
      <div class="container">
        <span class="section-label" style="color:rgba(245,240,232,.35)">The Edit</span>
        <h2 class="newsletter__title reveal" id="newsletter-title">Stay Close to AURUM</h2>
        <p class="newsletter__sub reveal">Curated stories, private events, new arrivals. For those who care.</p>
        <form class="newsletter__form reveal" id="homeNewsletterForm" novalidate>
          <input type="email" class="newsletter__input" placeholder="Enter your email" aria-label="Email address" required />
          <button type="submit" class="btn btn--gold">Subscribe</button>
        </form>
      </div>
    </section>
  `;
  initProductCards(app);
  document.getElementById('homeNewsletterForm')?.addEventListener('submit', e => { e.preventDefault(); showToast('Welcome to AURUM.', 'success'); e.target.reset(); });
}

/* ── COLLECTION ── */
function renderCollection(app, params) {
  let activeFilter = params?.get('cat') || 'all';
  let activeSort   = 'featured';
  let activeView   = 'grid';
  const categories = ['all', 'fragrance', 'leather', 'ceramic', 'candle', 'wine', 'tote'];

  app.className = 'page-collection';
  const render = () => {
    let products = [...PRODUCTS];
    if (activeFilter !== 'all') products = products.filter(p => p.category === activeFilter);
    if (activeSort === 'price-asc')  products.sort((a, b) => a.price - b.price);
    if (activeSort === 'price-desc') products.sort((a, b) => b.price - a.price);
    if (activeSort === 'name')       products.sort((a, b) => a.name.localeCompare(b.name));

    app.innerHTML = `
      <section class="collection-hero">
        <div class="container">
          <div class="collection-hero__label">Maison AURUM — SS26</div>
          <h1 class="collection-hero__title">The Collection</h1>
          <p class="collection-hero__sub">${products.length} curated objects of enduring desire</p>
        </div>
      </section>

      <div class="collection-toolbar">
        <div class="container collection-toolbar__inner">
          <div class="collection-filters" role="group" aria-label="Filter by category">
            ${categories.map(cat => `
              <button class="filter-btn ${activeFilter === cat ? 'active' : ''}" data-filter="${cat}">${cat === 'all' ? 'All Objects' : cat.charAt(0).toUpperCase() + cat.slice(1)}</button>
            `).join('')}
          </div>
          <div class="collection-sort">
            <span class="collection-count">${products.length} items</span>
            <select class="sort-select" aria-label="Sort by" id="sortSelect">
              <option value="featured" ${activeSort === 'featured' ? 'selected' : ''}>Featured</option>
              <option value="price-asc" ${activeSort === 'price-asc' ? 'selected' : ''}>Price: Low–High</option>
              <option value="price-desc" ${activeSort === 'price-desc' ? 'selected' : ''}>Price: High–Low</option>
              <option value="name" ${activeSort === 'name' ? 'selected' : ''}>Name A–Z</option>
            </select>
            <div class="view-toggle" role="group" aria-label="View style">
              <button class="view-btn ${activeView === 'grid' ? 'active' : ''}" data-view="grid" aria-label="Grid view" aria-pressed="${activeView === 'grid'}">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="0" y="0" width="6" height="6"/><rect x="8" y="0" width="6" height="6"/><rect x="0" y="8" width="6" height="6"/><rect x="8" y="8" width="6" height="6"/></svg>
              </button>
              <button class="view-btn ${activeView === 'list' ? 'active' : ''}" data-view="list" aria-label="List view" aria-pressed="${activeView === 'list'}">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="0" y="0" width="14" height="2"/><rect x="0" y="6" width="14" height="2"/><rect x="0" y="12" width="14" height="2"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="collection-body">
        <div class="container">
          <div class="collection-grid ${activeView}" id="collectionGrid">
            ${products.length ? products.map((p, i) => buildProductCard(p, { delay: (i % 4) + 1 })).join('') : '<p style="opacity:.4;grid-column:1/-1;text-align:center;padding:80px 0">No products found.</p>'}
          </div>
        </div>
      </div>
    `;

    app.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        const grid = app.querySelector('.collection-grid');
        grid.classList.add('filtering');
        setTimeout(() => { render(); }, 250);
      });
    });
    app.querySelector('#sortSelect')?.addEventListener('change', e => { activeSort = e.target.value; render(); });
    app.querySelectorAll('[data-view]').forEach(btn => { btn.addEventListener('click', () => { activeView = btn.dataset.view; render(); }); });
    initProductCards(app);
    initRevealAnimations();
  };
  render();
}

/* ── PRODUCT DETAIL ── */
function renderProduct(app, params) {
  const id = params?.get('id');
  const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
  Store.addRecentlyViewed(product);

  let selectedSize = product.sizes[0] || '';
  let selectedQty  = 1;

  const images = [
    product.img || null,
    null, null, null,
  ];
  const thumbPlaceholders = ['fragrance', 'ceramic', 'leather', 'candle'];

  app.className = 'page-product';
  app.innerHTML = `
    <div class="container">
      <div class="product-detail">
        <!-- Gallery -->
        <div class="product-gallery" aria-label="Product images">
          <div class="product-gallery__main" id="galleryMain" tabindex="0" aria-label="Main product image">
            ${product.img
              ? `<img src="${product.img}" alt="${product.name}" class="product-gallery__img" id="mainImg" />`
              : `<div class="product-gallery__img product-placeholder product-placeholder--${product.placeholder}" id="mainImg"></div>`}
          </div>
          <div class="product-gallery__thumbs" role="list" aria-label="Product image thumbnails">
            ${images.map((img, i) => `
              <button class="product-gallery__thumb ${i === 0 ? 'active' : ''}" data-thumb="${i}" aria-label="View image ${i + 1}" aria-pressed="${i === 0}">
                ${img ? `<img src="${img}" alt="Product view ${i + 1}" />` : `<div class="product-placeholder product-placeholder--${thumbPlaceholders[i]}" style="width:100%;height:100%"></div>`}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Info -->
        <div class="product-info reveal-right">
          <nav class="product-info__breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a> <span>/</span>
            <a href="#/collection">Collection</a> <span>/</span>
            <span>${product.name}</span>
          </nav>
          <div class="product-info__category">${product.category}</div>
          <h1 class="product-info__title">${product.name}</h1>
          <p class="product-info__subtitle">${product.subtitle}</p>
          <div class="product-info__price">
            ${product.originalPrice ? `<span class="product-info__price-original">$${product.originalPrice}</span>` : ''}
            <span class="product-info__price-main">$${product.price}</span>
            ${product.originalPrice ? `<span class="product-info__price-badge">Sale</span>` : ''}
          </div>

          <!-- Rating -->
          <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-6)">
            <div style="display:flex;gap:2px">${'★'.repeat(Math.floor(product.rating)).split('').map(s => `<span style="color:var(--gold)">${s}</span>`).join('')}</div>
            <span style="font-size:.8rem;opacity:.5">${product.rating} (${product.reviews} reviews)</span>
          </div>

          <hr class="product-divider" />

          ${product.sizes.length ? `
          <div class="product-option">
            <div class="product-option__label">Size <span class="product-option__value" id="selectedSizeLabel">${selectedSize}</span></div>
            <div class="variant-btns" role="group" aria-label="Select size">
              ${product.sizes.map(size => `
                <button class="variant-btn ${size === selectedSize ? 'active' : ''}" data-size="${size}" aria-pressed="${size === selectedSize}">${size}</button>
              `).join('')}
            </div>
          </div>
          ` : ''}

          ${product.colors.length ? `
          <div class="product-option">
            <div class="product-option__label">Colour</div>
            <div style="display:flex;gap:var(--space-3)" role="group" aria-label="Select colour">
              ${product.colors.map((c, i) => `
                <button class="color-swatch ${i === 0 ? 'active' : ''}" style="background:${c}" data-color="${c}" aria-label="Colour ${c}" aria-pressed="${i === 0}"></button>
              `).join('')}
            </div>
          </div>
          ` : ''}

          <div class="product-option">
            <div class="product-option__label">Quantity</div>
            <div class="product-qty" role="group" aria-label="Quantity">
              <button class="product-qty__btn" id="qtyDec" aria-label="Decrease quantity">−</button>
              <span class="product-qty__num" id="qtyNum" aria-live="polite">${selectedQty}</span>
              <button class="product-qty__btn" id="qtyInc" aria-label="Increase quantity">+</button>
            </div>
          </div>

          <div class="product-actions">
            <button class="btn btn--primary btn--lg" id="addToCartBtn" aria-label="Add ${product.name} to cart">Add to Cart</button>
            <button class="btn btn--ghost btn--icon btn--lg" id="wishlistProductBtn" aria-label="${Store.isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="${Store.isWishlisted(product.id) ? 'var(--gold)' : 'none'}" stroke="${Store.isWishlisted(product.id) ? 'var(--gold)' : 'currentColor'}" stroke-width="1.5" aria-hidden="true"><path d="M10 17.5S2.5 12.5 2.5 7a4.5 4.5 0 0 1 7.5-3.4A4.5 4.5 0 0 1 17.5 7c0 5.5-7.5 10.5-7.5 10.5Z"/></svg>
            </button>
          </div>

          <ul class="product-features" aria-label="Product features">
            <li class="product-feature">Free worldwide shipping on orders over $200</li>
            <li class="product-feature">Complimentary gift wrapping with every order</li>
            <li class="product-feature">Lifetime guarantee — we stand behind our craft</li>
            <li class="product-feature">Made by artisan partners across 6 countries</li>
          </ul>

          <div class="product-accordion" role="list">
            ${[
              { title: 'Description', body: product.description },
              { title: 'Materials & Craft', body: product.ingredients + ' ' + product.origin },
              { title: 'Shipping & Returns', body: 'All orders are shipped within 2–3 business days via our courier partners. Free returns within 30 days of delivery. Gift wrapping available at checkout.' },
              { title: 'Care Guide', body: 'Each product comes with a care card specific to its material. Store away from direct sunlight. For leather, apply our conditioning balm twice yearly. For ceramics, hand wash only.' },
            ].map((item, i) => `
              <div class="accordion-item ${i === 0 ? 'open' : ''}" role="listitem">
                <button class="accordion-btn" aria-expanded="${i === 0}" aria-controls="accordion-body-${i}">
                  ${item.title}
                  <span class="accordion-icon" aria-hidden="true"></span>
                </button>
                <div class="accordion-body" id="accordion-body-${i}" role="region" aria-label="${item.title}">
                  <p>${item.body}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Related Products -->
      <section style="padding:var(--space-16) 0 var(--space-24)" aria-labelledby="related-title">
        <span class="section-label">You May Also Love</span>
        <h2 class="section-title section-title--sm" id="related-title" style="margin-bottom:var(--space-10)">More from the Collection</h2>
        <div class="featured__grid" id="relatedGrid">
          ${PRODUCTS.filter(p => p.id !== product.id).slice(0, 4).map((p, i) => buildProductCard(p, { delay: i + 1 })).join('')}
        </div>
      </section>
    </div>
  `;

  // Gallery thumbs
  app.querySelectorAll('.product-gallery__thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      app.querySelectorAll('.product-gallery__thumb').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      thumb.classList.add('active'); thumb.setAttribute('aria-pressed', 'true');
    });
  });

  // Sizes
  app.querySelectorAll('[data-size]').forEach(btn => {
    btn.addEventListener('click', () => {
      app.querySelectorAll('[data-size]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true');
      selectedSize = btn.dataset.size;
      const label = app.querySelector('#selectedSizeLabel');
      if (label) label.textContent = selectedSize;
    });
  });

  // Colors
  app.querySelectorAll('.color-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      app.querySelectorAll('.color-swatch').forEach(s => { s.classList.remove('active'); s.setAttribute('aria-pressed', 'false'); });
      swatch.classList.add('active'); swatch.setAttribute('aria-pressed', 'true');
    });
  });

  // Qty
  app.querySelector('#qtyDec')?.addEventListener('click', () => { selectedQty = Math.max(1, selectedQty - 1); app.querySelector('#qtyNum').textContent = selectedQty; });
  app.querySelector('#qtyInc')?.addEventListener('click', () => { selectedQty++; app.querySelector('#qtyNum').textContent = selectedQty; });

  // Add to Cart
  app.querySelector('#addToCartBtn')?.addEventListener('click', () => {
    Store.addToCart({ ...product, variant: selectedSize || product.colors[0] || '', qty: selectedQty });
    updateBadges();
    showToast(`Added to Cart — ${product.name}`, 'success');
    openCart();
  });

  // Wishlist
  app.querySelector('#wishlistProductBtn')?.addEventListener('click', () => {
    const btn = app.querySelector('#wishlistProductBtn');
    const svg = btn.querySelector('svg');
    const added = Store.toggleWishlist(product);
    svg.setAttribute('fill', added ? 'var(--gold)' : 'none');
    svg.setAttribute('stroke', added ? 'var(--gold)' : 'currentColor');
    btn.setAttribute('aria-label', added ? 'Remove from wishlist' : 'Add to wishlist');
    showToast(added ? `Saved — ${product.name}` : `Removed from Wishlist`, 'success');
    updateBadges();
  });

  // Accordions
  app.querySelectorAll('.accordion-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const isOpen = item.classList.contains('open');
      app.querySelectorAll('.accordion-item').forEach(i => { i.classList.remove('open'); i.querySelector('.accordion-btn').setAttribute('aria-expanded', 'false'); });
      if (!isOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  initProductCards(app);
}

/* ── CART PAGE ── */
function renderCartPage(app) {
  app.className = 'page-cart';
  const { cart } = Store.get();
  const isEmpty = cart.length === 0;

  const render = () => {
    const { cart } = Store.get();
    const total = Store.cartTotal();
    app.innerHTML = `
      <div class="cart-page">
        <div class="container">
          <h1 class="cart-page__title">Shopping Cart <span style="font-size:1.2rem;opacity:.3;font-family:var(--font-sans)">(${Store.cartCount()})</span></h1>
          ${cart.length === 0 ? `
            <div style="text-align:center;padding:var(--space-24) 0">
              <div style="font-family:var(--font-serif);font-size:4rem;opacity:.15;margin-bottom:var(--space-4)">○</div>
              <p style="opacity:.5;margin-bottom:var(--space-8)">Your cart is empty</p>
              <a href="#/collection" class="btn btn--primary">Explore Collection</a>
            </div>
          ` : `
            <div class="cart-page__body">
              <div class="cart-page__items">
                ${cart.map(item => `
                  <div class="cart-page-item" data-id="${item.id}" data-variant="${item.variant || ''}">
                    <div class="cart-page-item__img" style="background: url('${item.img}') center/cover no-repeat;"></div>
                    <div class="cart-page-item__info">
                      <a href="#/product?id=${item.id}" class="cart-page-item__name">${item.name}</a>
                      <div class="cart-page-item__variant">${item.variant || ''} &nbsp;·&nbsp; ${item.category}</div>
                      <div class="cart-page-item__qty">
                        <button class="cart-page-item__qty-btn" data-action="dec" aria-label="Decrease quantity">−</button>
                        <span class="cart-page-item__qty-num" aria-live="polite">${item.qty}</span>
                        <button class="cart-page-item__qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
                      </div>
                      <button class="cart-page-item__remove" data-action="remove">Remove</button>
                    </div>
                    <div class="cart-page-item__price">$${(item.price * item.qty).toFixed(0)}</div>
                  </div>
                `).join('')}
              </div>
              <div class="cart-summary">
                <h2 class="cart-summary__title">Order Summary</h2>
                <div class="cart-summary__row"><span>Subtotal</span><span>$${total.toFixed(0)}</span></div>
                <div class="cart-summary__row"><span>Shipping</span><span>${total > 200 ? 'Free' : '$25'}</span></div>
                <div class="cart-summary__row"><span>Tax (estimated)</span><span>$${(total * 0.08).toFixed(0)}</span></div>
                <div class="cart-summary__row" style="font-weight:600;padding-top:var(--space-4)">
                  <span class="cart-summary__total">Total</span>
                  <span class="cart-summary__total">$${(total + (total > 200 ? 0 : 25) + total * 0.08).toFixed(0)}</span>
                </div>
                <div class="cart-summary__promo">
                  <input type="text" class="cart-summary__promo-input" placeholder="Promo code" aria-label="Promo code" id="promoInput" />
                  <button class="cart-summary__promo-btn" id="promoBtn">Apply</button>
                </div>
                <a href="#/checkout" class="btn btn--primary btn--full btn--lg">Checkout</a>
                <a href="#/collection" class="btn btn--ghost btn--full" style="margin-top:var(--space-2)">Continue Shopping</a>
                <div style="display:flex;align-items:center;justify-content:center;gap:var(--space-3);margin-top:var(--space-4);font-size:.72rem;opacity:.4">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1" y="5" width="12" height="8" rx="2"/><path d="M4 5V4a3 3 0 0 1 6 0v1"/></svg>
                  Secure 256-bit encrypted checkout
                </div>
              </div>
            </div>
          `}
        </div>
      </div>
    `;

    app.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const row = btn.closest('[data-id]');
        const id = row.dataset.id; const variant = row.dataset.variant;
        if (btn.dataset.action === 'inc') Store.updateQty(id, variant, 1);
        if (btn.dataset.action === 'dec') Store.updateQty(id, variant, -1);
        if (btn.dataset.action === 'remove') Store.removeFromCart(id, variant);
        render();
        updateBadges();
      });
    });

    app.querySelector('#promoBtn')?.addEventListener('click', () => {
      const code = app.querySelector('#promoInput')?.value.trim().toUpperCase();
      if (code === 'AURUM10') showToast('Code applied — 10% off!', 'success');
      else showToast('Invalid promo code.');
    });
  };
  render();
}

/* ── CHECKOUT ── */
function renderCheckout(app) {
  app.className = 'page-checkout';
  let step = 1;
  const { cart } = Store.get();
  const total = Store.cartTotal();
  const shipping = total > 200 ? 0 : 25;
  const tax = total * 0.08;
  const orderTotal = (total + shipping + tax).toFixed(0);

  const steps = ['Contact', 'Shipping', 'Payment'];

  const render = () => {
    app.innerHTML = `
      <div class="checkout">
        <div class="container">
          <h1 class="checkout__title">Checkout</h1>
          <div class="checkout-progress" role="list" aria-label="Checkout steps">
            ${steps.map((s, i) => `
              <div class="checkout-step ${step === i + 1 ? 'active' : ''} ${step > i + 1 ? 'done' : ''}" role="listitem">
                <div class="checkout-step__num">${step > i + 1 ? '✓' : i + 1}</div>
                <span>${s}</span>
              </div>
              ${i < steps.length - 1 ? '<div class="checkout-step__divider" aria-hidden="true"></div>' : ''}
            `).join('')}
          </div>
          <div class="checkout__body">
            <div class="checkout__form">
              ${step === 1 ? renderContactForm() : ''}
              ${step === 2 ? renderShippingForm() : ''}
              ${step === 3 ? renderPaymentForm() : ''}
            </div>
            <div class="checkout-order-summary">
              <h2 style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:var(--space-6)">Your Order</h2>
              ${cart.map(item => `
                <div class="checkout-order-item">
                  <div class="checkout-order-img" style="background: url('${item.img}') center/cover no-repeat;">
                    <span class="checkout-order-img__badge">${item.qty}</span>
                  </div>
                  <div class="checkout-order-info">
                    <div class="checkout-order-name">${item.name}</div>
                    <div class="checkout-order-variant">${item.variant || ''}</div>
                    <div class="checkout-order-price">$${(item.price * item.qty).toFixed(0)}</div>
                  </div>
                </div>
              `).join('')}
              <hr style="border:none;border-top:1px solid rgba(26,26,24,.1);margin:var(--space-4) 0" />
              <div style="display:flex;justify-content:space-between;font-size:.875rem;margin-bottom:var(--space-2)"><span>Subtotal</span><span>$${total.toFixed(0)}</span></div>
              <div style="display:flex;justify-content:space-between;font-size:.875rem;margin-bottom:var(--space-2)"><span>Shipping</span><span>${shipping === 0 ? 'Free' : '$' + shipping}</span></div>
              <div style="display:flex;justify-content:space-between;font-size:.875rem;margin-bottom:var(--space-4)"><span>Tax</span><span>$${tax.toFixed(0)}</span></div>
              <div style="display:flex;justify-content:space-between;font-family:var(--font-serif);font-size:1.2rem;font-weight:500;border-top:1px solid rgba(26,26,24,.1);padding-top:var(--space-4)"><span>Total</span><span>$${orderTotal}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
    bindCheckoutForm();
  };

  const renderContactForm = () => `
    <div class="checkout__form-section">
      <h2 class="checkout__section-title">Contact Information</h2>
      <div class="form-group"><label class="form-label" for="email">Email Address</label><input type="email" id="email" class="form-input" placeholder="you@example.com" autocomplete="email" required /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label" for="firstName">First Name</label><input type="text" id="firstName" class="form-input" placeholder="First name" autocomplete="given-name" required /></div>
        <div class="form-group"><label class="form-label" for="lastName">Last Name</label><input type="text" id="lastName" class="form-input" placeholder="Last name" autocomplete="family-name" required /></div>
      </div>
      <div class="form-group"><label class="form-label" for="phone">Phone Number</label><input type="tel" id="phone" class="form-input" placeholder="+1 (555) 000-0000" autocomplete="tel" /></div>
    </div>
    <button class="btn btn--primary btn--lg" id="nextBtn">Continue to Shipping →</button>
  `;

  const renderShippingForm = () => `
    <div class="checkout__form-section">
      <h2 class="checkout__section-title">Shipping Address</h2>
      <div class="form-group"><label class="form-label" for="address">Address</label><input type="text" id="address" class="form-input" placeholder="123 Avenue de la Paix" autocomplete="street-address" required /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label" for="city">City</label><input type="text" id="city" class="form-input" placeholder="Paris" autocomplete="address-level2" required /></div>
        <div class="form-group"><label class="form-label" for="zip">Postal Code</label><input type="text" id="zip" class="form-input" placeholder="75001" autocomplete="postal-code" required /></div>
      </div>
      <div class="form-group"><label class="form-label" for="country">Country</label>
        <select id="country" class="form-select" autocomplete="country"><option>France</option><option>United Kingdom</option><option>United States</option><option>Japan</option><option>Germany</option><option>Italy</option></select>
      </div>
      <div style="margin:var(--space-6) 0">
        ${['Standard (5–7 days) — Free over $200', 'Express (2–3 days) — $35', 'Next Day — $65'].map((opt, i) => `
          <label style="display:flex;align-items:flex-start;gap:var(--space-4);padding:var(--space-4);border:1px solid rgba(26,26,24,.15);border-radius:var(--radius-md);margin-bottom:var(--space-2);cursor:none">
            <input type="radio" name="shipping" value="${i}" ${i === 0 ? 'checked' : ''} style="margin-top:2px;accent-color:var(--gold)" />
            <span style="font-size:.875rem">${opt}</span>
          </label>
        `).join('')}
      </div>
    </div>
    <div style="display:flex;gap:var(--space-3)">
      <button class="btn btn--ghost" id="backBtn">← Back</button>
      <button class="btn btn--primary btn--lg" id="nextBtn" style="flex:1">Continue to Payment →</button>
    </div>
  `;

  const renderPaymentForm = () => `
    <div class="checkout__form-section">
      <h2 class="checkout__section-title">Payment</h2>
      <div class="payment-tabs" role="tablist">
        <div class="payment-tab active" role="tab" tabindex="0">💳 Card</div>
        <div class="payment-tab" role="tab" tabindex="0">PayPal</div>
        <div class="payment-tab" role="tab" tabindex="0">Apple Pay</div>
      </div>
      <div class="card-field">
        <span>Card number</span>
        <div class="card-field__icons"><span>VISA</span><span>MC</span><span>AMEX</span></div>
      </div>
      <div class="form-group"><label class="form-label" for="cardNum">Card Number</label><input type="text" id="cardNum" class="form-input" placeholder="4242 4242 4242 4242" maxlength="19" autocomplete="cc-number" /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label" for="expiry">Expiry</label><input type="text" id="expiry" class="form-input" placeholder="MM / YY" maxlength="7" autocomplete="cc-exp" /></div>
        <div class="form-group"><label class="form-label" for="cvv">CVV</label><input type="text" id="cvv" class="form-input" placeholder="•••" maxlength="4" autocomplete="cc-csc" /></div>
      </div>
      <div class="form-group"><label class="form-label" for="cardName">Name on Card</label><input type="text" id="cardName" class="form-input" placeholder="As it appears on your card" autocomplete="cc-name" /></div>
    </div>
    <div style="display:flex;gap:var(--space-3)">
      <button class="btn btn--ghost" id="backBtn">← Back</button>
      <button class="btn btn--gold btn--lg" id="placeOrderBtn" style="flex:1">Place Order — $${orderTotal}</button>
    </div>
  `;

  const bindCheckoutForm = () => {
    app.querySelector('#nextBtn')?.addEventListener('click', () => { step = Math.min(3, step + 1); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    app.querySelector('#backBtn')?.addEventListener('click', () => { step = Math.max(1, step - 1); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    app.querySelector('#placeOrderBtn')?.addEventListener('click', () => {
      const btn = app.querySelector('#placeOrderBtn');
      btn.textContent = 'Processing...'; btn.disabled = true;
      setTimeout(() => { Store.clearCart(); updateBadges(); window.location.hash = '/success'; }, 1800);
    });
    // Card number formatting
    app.querySelector('#cardNum')?.addEventListener('input', e => {
      let val = e.target.value.replace(/\D/g, '').slice(0, 16);
      e.target.value = val.replace(/(.{4})/g, '$1 ').trim();
    });
    app.querySelector('#expiry')?.addEventListener('input', e => {
      let val = e.target.value.replace(/\D/g, '').slice(0, 4);
      if (val.length > 2) val = val.slice(0, 2) + ' / ' + val.slice(2);
      e.target.value = val;
    });
  };
  render();
}

/* ── SUCCESS ── */
function renderSuccess(app) {
  app.className = 'page-success';
  const orderNum = 'AUR-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  app.innerHTML = `
    <div class="success container">
      <div class="success__confetti" id="confettiContainer" aria-hidden="true"></div>
      <div class="success__icon" role="img" aria-label="Order confirmed">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline class="success__checkmark" points="12,24 20,32 36,16"/>
        </svg>
      </div>
      <span class="success__label">Order Confirmed</span>
      <h1 class="success__title">Thank you.<br>Your order is on its way.</h1>
      <p class="success__body">We are preparing your AURUM objects with care. A confirmation has been sent to your email. Tracking details will follow within 24 hours.</p>
      <div class="success__order-num">
        Order Reference: <strong>${orderNum}</strong>
      </div>
      <div class="success__actions">
        <a href="#/" class="btn btn--primary btn--lg">Return Home</a>
        <a href="#/collection" class="btn btn--ghost btn--lg">Continue Shopping</a>
      </div>
    </div>
  `;
  // Confetti
  const container = document.getElementById('confettiContainer');
  const colors = ['#c9a84c', '#1c3a2a', '#f5f0e8', '#d4b565', '#1a1a18'];
  for (let i = 0; i < 80; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left:${Math.random() * 100}%;
      top:-20px;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:${1.5 + Math.random() * 2}s;
      animation-delay:${Math.random() * 1.5}s;
      width:${6 + Math.random() * 8}px;
      height:${6 + Math.random() * 8}px;
      border-radius:${Math.random() > .5 ? '50%' : '2px'};
    `;
    container.appendChild(piece);
  }
  setTimeout(() => { container.remove(); }, 4000);
}

/* ── WISHLIST ── */
function renderWishlist(app) {
  app.className = 'page-wishlist';
  const { wishlist } = Store.get();
  app.innerHTML = `
    <div class="wishlist container">
      <h1 class="wishlist__title">Wishlist</h1>
      <p class="wishlist__sub">${wishlist.length} saved ${wishlist.length === 1 ? 'object' : 'objects'}</p>
      ${wishlist.length === 0 ? `
        <div class="wishlist__empty">
          <div class="wishlist__empty-icon">♡</div>
          <p>Nothing saved yet. Explore the collection and save what moves you.</p>
          <a href="#/collection" class="btn btn--primary">Explore Collection</a>
        </div>
      ` : `
        <div class="featured__grid" id="wishlistGrid">
          ${wishlist.map((p, i) => buildProductCard(p, { delay: (i % 4) + 1 })).join('')}
        </div>
      `}
    </div>
  `;
  if (wishlist.length) initProductCards(app);
}

/* ── ABOUT ── */
function renderAbout(app) {
  app.className = 'page-about';
  app.innerHTML = `
    <section class="about-hero" aria-label="About AURUM">
      <img src="assets/images/lifestyle.jpg" alt="Lifestyle — AURUM Maison" class="about-hero__img" />
      <div class="about-hero__gradient" aria-hidden="true"></div>
      <div class="about-hero__content container">
        <div class="about-hero__label">Maison AURUM</div>
        <h1 class="about-hero__title">Founded on<br>Obsession.</h1>
      </div>
    </section>

    <section class="about-manifesto" aria-labelledby="manifesto-title">
      <div class="container--narrow container">
        <p class="about-manifesto__text reveal" id="manifesto-title">
          We believe that the objects we choose to live with are a<br><em>declaration of who we are</em>.<br>
          We make things that make that declaration worth making.
        </p>
      </div>
    </section>

    <section class="about-values" aria-labelledby="values-title">
      <div class="container">
        <span class="section-label reveal">Our Principles</span>
        <h2 class="section-title section-title--md reveal" id="values-title">What We Stand For</h2>
        <div class="about-values__grid">
          ${[
            { num: '01', title: 'Craft Without Compromise', body: 'Every object we make is produced in partnership with artisan workshops that have mastered their material over generations. We do not scale speed at the expense of quality.' },
            { num: '02', title: 'Materials of Integrity', body: 'We source only from suppliers who share our values. Our leather is tanned using traditional vegetable methods. Our candles use only pure beeswax. No shortcuts.' },
            { num: '03', title: 'Design That Endures', body: 'We design for decades, not seasons. Our aesthetic is never dictated by trend. We ask only one question: will this still be beautiful in thirty years?' },
          ].map(v => `
            <div class="about-value reveal">
              <div class="about-value__num">${v.num}</div>
              <h3 class="about-value__title">${v.title}</h3>
              <p class="about-value__body">${v.body}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="about-team" aria-labelledby="team-title">
      <div class="container">
        <span class="section-label reveal" style="color:rgba(245,240,232,.35)">The People</span>
        <h2 class="section-title section-title--md text-ivory reveal" id="team-title">The Makers Behind<br>the Maison</h2>
        <div class="about-team__grid">
          ${[
            { name: 'Mathilde Rémy', role: 'Founder & Creative Director', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
            { name: 'Kenji Watanabe', role: 'Head of Ceramics', img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
            { name: 'Lucia Ferreira', role: 'Master Perfumer', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80' },
          ].map(m => `
            <div class="team-card reveal">
              <div class="team-card__img" style="overflow:hidden">
                <img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.6s cubic-bezier(0.19, 1, 0.22, 1)" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
              </div>
              <div class="team-card__name">${m.name}</div>
              <div class="team-card__role">${m.role}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section style="padding:var(--space-24) 0;background:var(--gold)">
      <div class="container" style="text-align:center">
        <h2 class="section-title section-title--md reveal" style="color:var(--charcoal);margin-bottom:var(--space-6)">Ready to Begin?</h2>
        <p class="reveal" style="opacity:.7;margin-bottom:var(--space-8)">Explore the collection. Find what speaks to you.</p>
        <a href="#/collection" class="btn btn--primary btn--lg reveal">Explore Collection</a>
      </div>
    </section>
  `;
}

/* ── LOOKBOOK ── */
function renderLookbook(app) {
  app.className = 'page-lookbook';
  app.innerHTML = `
    <div class="lookbook-page">
      <div class="lookbook-intro">
        <div class="container">
          <div class="lookbook-intro__chapter reveal">Chapter I</div>
          <h1 class="lookbook-intro__title reveal">The Golden<br>Hour.</h1>
          <p class="lookbook-intro__sub reveal">SS26 — A campaign about light, time, and objects that endure. Shot over three days across Paris, Kyoto, and the Cotswolds.</p>
        </div>
      </div>

      <div class="lookbook-fullscreen reveal-scale">
        <div style="width:100%;height:100%;${LOOKBOOK_STYLES[0]};display:flex;align-items:center;justify-content:center">
          <div style="color:rgba(245,240,232,.06);font-family:var(--font-serif);font-size:20vw;font-weight:300;letter-spacing:.1em;user-select:none">I</div>
        </div>
        <div class="lookbook-fullscreen__caption">
          <span style="font-size:.7rem;letter-spacing:.25em;text-transform:uppercase;color:rgba(245,240,232,.4);display:block;margin-bottom:var(--space-2)">Oud Impérial — Paris</span>
          <h2 style="font-family:var(--font-serif);font-size:2rem;color:var(--ivory);font-weight:300">"The first drop. The last impression."</h2>
        </div>
      </div>

      <div class="lookbook-split">
        <div class="lookbook-split__img reveal-left">
          <div style="width:100%;height:100%;${LOOKBOOK_STYLES[2]}"></div>
        </div>
        <div class="lookbook-split__text reveal-right">
          <div class="lookbook-split__text-label">Wabi Vessel — Kyoto</div>
          <h2 class="lookbook-split__text-title">The beauty of imperfection. The perfection of beauty.</h2>
          <p class="lookbook-split__text-body">Our ceramicist Kenji Watanabe works with the natural irregularities of the clay. He says: "I never fight the material. I listen to it." Each Wabi Vessel is its own world.</p>
          <a href="#/product?id=AUR-C01" class="btn btn--ghost-light" style="margin-top:var(--space-8)">Shop Wabi Vessel</a>
        </div>
      </div>

      <div class="lookbook-grid">
        ${LOOKBOOK_STYLES.map((style, i) => `
          <div class="lookbook-grid__item">
            <div style="width:100%;height:100%;${style}"></div>
          </div>
        `).join('')}
      </div>

      <section style="padding:var(--space-24) 0;background:var(--ivory)">
        <div class="container" style="text-align:center">
          <span class="section-label reveal">The Collection</span>
          <h2 class="section-title section-title--md reveal" style="margin-bottom:var(--space-12)">Shop the Campaign</h2>
          <div class="featured__grid" id="lookbookShop">
            ${PRODUCTS.slice(0, 4).map((p, i) => buildProductCard(p, { delay: i + 1 })).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
  initProductCards(app);
}

/* ── JOURNAL ── */
function renderJournal(app) {
  app.className = 'page-journal';
  app.innerHTML = `
    <section class="journal-hero">
      <div class="container">
        <span class="section-label reveal">Stories & Perspectives</span>
        <h1 class="journal-hero__title reveal">The AURUM<br>Journal</h1>
      </div>
    </section>
    <section class="journal-grid">
      <div class="container">
        <div class="journal-grid__inner">
          <!-- Featured -->
          <div class="journal-featured reveal">
            <div class="journal-featured__img">
              <div style="width:100%;height:100%;${LOOKBOOK_STYLES[4]}"></div>
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4)">
                <span style="font-size:.65rem;letter-spacing:.15em;text-transform:uppercase;color:var(--gold)">Perspective</span>
                <span style="font-size:.72rem;opacity:.4">June 2026</span>
              </div>
              <h2 class="journal-featured__title" style="margin-bottom:var(--space-4)">The Art of Slowness — Why Less Is the Ultimate Luxury</h2>
              <p style="font-size:.9rem;line-height:1.7;opacity:.6;margin-bottom:var(--space-5)">In an age of instant gratification, choosing to move with intention has become the most radical act of self-possession.</p>
              <span style="font-size:.7rem;letter-spacing:.15em;text-transform:uppercase;color:var(--gold);font-weight:500">Read Story →</span>
            </div>
          </div>
          <!-- Regular Posts -->
          ${JOURNAL_POSTS.filter(p => !p.featured).map((post, i) => `
            <article class="journal-card reveal reveal-delay-${(i % 3) + 1}">
              <div class="journal-card__img">
                <div style="width:100%;height:100%;${LOOKBOOK_STYLES[i % LOOKBOOK_STYLES.length]}"></div>
              </div>
              <div class="journal-card__meta">
                <span class="journal-card__category">${post.category}</span>
                <span style="opacity:.3">·</span>
                <span class="journal-card__date">${post.date}</span>
              </div>
              <h3 class="journal-card__title">${post.title}</h3>
              <p class="journal-card__excerpt">${post.excerpt}</p>
              <span class="journal-card__read">Read Story →</span>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

/* ── SEARCH ── */
function renderSearch(app) {
  app.className = 'page-collection';
  app.innerHTML = `
    <div style="padding:var(--space-32) 0 var(--space-24);min-height:100vh" class="container">
      <span class="section-label">Search</span>
      <h1 style="font-family:var(--font-serif);font-size:clamp(2rem,5vw,4rem);font-weight:300;margin-bottom:var(--space-10)">What are you<br>looking for?</h1>
      <div style="position:relative;margin-bottom:var(--space-12)">
        <input type="search" id="pageSearchInput" placeholder="Search objects..." aria-label="Search" style="width:100%;height:72px;border:none;border-bottom:2px solid rgba(26,26,24,.15);background:none;font-family:var(--font-serif);font-size:1.8rem;padding:0 48px 0 0;outline:none;font-weight:300;color:var(--charcoal)" autocomplete="off" />
        <svg style="position:absolute;right:0;top:50%;transform:translateY(-50%);opacity:.3" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m17 17 5 5"/></svg>
      </div>
      <div id="pageSearchResults" class="featured__grid"></div>
    </div>
  `;
  const input = app.querySelector('#pageSearchInput');
  const results = app.querySelector('#pageSearchResults');
  input.focus();
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const matches = q ? PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)) : PRODUCTS;
    results.innerHTML = matches.map((p, i) => buildProductCard(p, { delay: (i % 4) + 1 })).join('');
    initProductCards(results);
    initRevealAnimations();
  });
  results.innerHTML = PRODUCTS.map((p, i) => buildProductCard(p, { delay: (i % 4) + 1 })).join('');
  initProductCards(results);
}

/* ── CONTACT ── */
function renderContact(app) {
  app.className = 'page-contact';
  app.innerHTML = `
    <div class="contact">
      <div class="container">
        <div class="contact__inner">
          <div class="contact__info">
            <div class="contact__label reveal">Get in Touch</div>
            <h1 class="contact__title reveal">We'd Love<br>to Hear<br>from You.</h1>
            <p class="contact__body reveal">Whether you have a question about a product, want to arrange a private consultation, or simply want to tell us something — we read every message.</p>
            <div class="contact__details reveal">
              ${[
                { label: 'Maison Paris', value: '18 Rue du Faubourg Saint-Honoré, 75008 Paris' },
                { label: 'Maison London', value: '14 Mount Street, Mayfair, London W1K 2RH' },
                { label: 'Email', value: 'hello@aurum-maison.com' },
                { label: 'Phone', value: '+33 (0)1 42 00 00 00' },
              ].map(d => `
                <div>
                  <div class="contact__detail-label">${d.label}</div>
                  <div class="contact__detail-value">${d.value}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="contact-form reveal-right">
            <h2 class="contact-form__title">Send a Message</h2>
            <form id="contactForm" novalidate>
              <div class="form-row">
                <div class="form-group"><label class="form-label" for="cFirstName">First Name</label><input type="text" id="cFirstName" class="form-input" placeholder="Mathilde" required /></div>
                <div class="form-group"><label class="form-label" for="cLastName">Last Name</label><input type="text" id="cLastName" class="form-input" placeholder="Rémy" required /></div>
              </div>
              <div class="form-group"><label class="form-label" for="cEmail">Email</label><input type="email" id="cEmail" class="form-input" placeholder="you@example.com" required /></div>
              <div class="form-group">
                <label class="form-label" for="cSubject">Subject</label>
                <select id="cSubject" class="form-select"><option>Product Enquiry</option><option>Private Consultation</option><option>Order Support</option><option>Press & Media</option><option>Partnership</option><option>Other</option></select>
              </div>
              <div class="form-group"><label class="form-label" for="cMessage">Message</label><textarea id="cMessage" class="form-textarea" placeholder="Tell us what's on your mind..." required></textarea></div>
              <button type="submit" class="btn btn--primary btn--full btn--lg">Send Message</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;
  app.querySelector('#contactForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.textContent = 'Sending...'; btn.disabled = true;
    setTimeout(() => { btn.textContent = 'Message Sent ✓'; btn.style.background = 'var(--emerald)'; e.target.reset(); showToast('Message sent. We\'ll be in touch soon.', 'success'); }, 1200);
  });
}

/* ── 404 ── */
function render404(app) {
  app.className = 'page-404';
  app.innerHTML = `
    <div class="error-404">
      <div class="error-404__num" aria-hidden="true">404</div>
      <div class="error-404__label">Page Not Found</div>
      <h1 class="error-404__title">Lost in the<br>Archive.</h1>
      <p class="error-404__body">The page you're looking for seems to have wandered off. It happens to the best of us.</p>
      <div style="display:flex;gap:var(--space-4);justify-content:center;flex-wrap:wrap">
        <a href="#/" class="btn btn--ghost-light btn--lg">Return Home</a>
        <a href="#/collection" class="btn btn--gold btn--lg">Explore Collection</a>
      </div>
    </div>
  `;
}

/* ── INIT ── */
updateBadges();
Router.init();
