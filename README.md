# AURUM — Objects of Enduring Desire

A luxury e-commerce single-page application for AURUM, a curated house of rare, handcrafted objects including fragrances, leather goods, ceramics, candles, and artisanal products.

## Features

- **Single-Page Application**: Custom hash-based routing with smooth page transitions
- **Product Catalog**: Browse and filter luxury products with detailed views
- **Shopping Cart**: Full cart management with quantity controls and localStorage persistence
- **Wishlist**: Save favorite items for later
- **Search**: Full-text search across products with category suggestions
- **Journal**: Editorial content and brand stories
- **Lookbook**: Visual gallery showcasing products in lifestyle settings
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Custom Cursor**: Elegant cursor effects for enhanced user experience
- **Animations**: Smooth reveal animations and transitions throughout

## Technology Stack

- **Pure JavaScript**: No frameworks - vanilla JS with custom architecture
- **CSS Custom Properties**: Comprehensive design system with tokens
- **LocalStorage**: Client-side data persistence for cart, wishlist, and recently viewed items
- **Intersection Observer API**: Scroll-triggered animations
- **CSS Grid & Flexbox**: Modern layout techniques

## Project Structure

```
aurum/
├── aurum/
│   ├── index.html          # Main HTML structure
│   ├── script.js           # Application logic (1550 lines)
│   ├── style.css           # Design system & styling (1151 lines)
│   └── assets/
│       └── images/         # Product and lifestyle images
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, for development)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/rajlaxmidherange-ux/Aurum-Luxury-Commerce.git
cd Aurum-Luxury-Commerce
```

2. Serve the project:
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (with http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

3. Open your browser and navigate to `http://localhost:8000/aurum`

### Direct File Access
You can also open `aurum/index.html` directly in your browser, though some features may be limited due to browser security policies.

## Design System

### Color Palette

```css
--charcoal:   #1a1a18      /* Primary dark */
--ivory:      #f5f0e8      /* Primary light */
--gold:       #c9a84c      /* Accent */
--emerald:    #1c3a2a      /* Success/green */
```

### Typography

- **Serif**: Cormorant Garamond (headlines, elegant feel)
- **Sans-serif**: Inter (UI elements, body text)

### Spacing Scale

```css
--space-1:  4px
--space-2:  8px
--space-4:  16px
--space-6:  24px
--space-8:  32px
--space-12: 48px
--space-16: 64px
--space-24: 96px
--space-32: 128px
```

### Components

#### Buttons
- `.btn--primary`: Primary action button
- `.btn--gold`: Gold accent button
- `.btn--ghost`: Outlined button
- `.btn--ghost-light`: Light outlined button for dark backgrounds

#### Product Cards
- Grid/list view options
- Quick-add functionality
- Wishlist toggle
- Color swatches
- Badge system (New, Bestseller, Sale)

## Architecture

### Store Module
Centralized state management with pub/sub pattern:
- Cart operations (add, remove, update quantity)
- Wishlist management
- Recently viewed tracking
- LocalStorage persistence

### Router
Hash-based routing system:
- Routes: `/`, `/collection`, `/product`, `/cart`, `/checkout`, `/wishlist`, `/about`, `/lookbook`, `/journal`, `/search`, `/contact`
- Page transition animations
- Dynamic content rendering

### Page Renderers
Each page has a dedicated render function:
- `renderHome()`: Homepage with hero, featured products, editorial
- `renderCollection()`: Product grid with filters
- `renderProduct()`: Individual product detail view
- `renderCartPage()`: Full cart page
- `renderCheckout()`: Checkout flow
- `renderWishlist()`: Saved items view
- `renderAbout()`: Brand story
- `renderLookbook()`: Visual gallery
- `renderJournal()`: Blog content
- `renderSearch()`: Search results
- `renderContact()`: Contact form

## Data Models

### Product Object
```javascript
{
  id: 'AUR-F01',
  category: 'fragrance',
  badge: 'Bestseller',
  name: 'Oud Impérial',
  subtitle: 'Product description',
  price: 285,
  originalPrice: null,
  sizes: ['30ml', '50ml', '100ml'],
  colors: ['#b8956a', '#1a1a18'],
  img: 'assets/images/product.jpg',
  placeholder: 'fragrance',
  description: 'Full product description',
  ingredients: 'Product ingredients',
  origin: 'Crafted in Grasse, France.',
  tags: ['fragrance', 'bestseller', 'new'],
  rating: 4.9,
  reviews: 312,
  featured: true
}
```

## Utility Functions

### Store API
```javascript
Store.get()                    // Get current state
Store.addToCart(product)       // Add item to cart
Store.removeFromCart(id, variant)  // Remove from cart
Store.updateQty(id, variant, delta)  // Update quantity
Store.toggleWishlist(product)  // Toggle wishlist status
Store.isWishlisted(id)         // Check wishlist status
Store.addRecentlyViewed(product)  // Track recently viewed
Store.cartTotal()              // Calculate cart total
Store.cartCount()              // Get cart item count
Store.subscribe(fn)            // Subscribe to state changes
```

### Router API
```javascript
Router.navigate(path)           // Navigate to route
Router.init()                  // Initialize router
Router.current()                // Get current route
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Adding New Products
Edit the `PRODUCTS` array in `script.js` (lines 57-151) to add new products.

### Modifying Styles
All styles are in `style.css` with a comprehensive design system using CSS custom properties.

### Adding New Routes
1. Add route to the `routes` object in the Router module (lines 190-204)
2. Create a render function for the new page
3. Add navigation links in `index.html`

## Performance Considerations

- Images use lazy loading
- Intersection Observer for scroll animations
- CSS animations use GPU-accelerated properties
- Minimal DOM manipulation
- Efficient state management with pub/sub pattern

## Accessibility

- Semantic HTML5 elements
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus management
- Screen reader compatible

## Future Enhancements

- Backend API integration
- Payment gateway integration
- User authentication
- Product reviews system
- Advanced filtering options
- Multi-language support
- Progressive Web App (PWA) features

## License

This project is proprietary and confidential.

## Credits

Crafted with intent for AURUM — Objects of Enduring Desire.

---

**Note**: This is a frontend-only prototype. For production deployment, backend integration and payment processing are required.
