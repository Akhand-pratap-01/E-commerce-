# MyBazaar: Frontend Documentation

Status: **all 12 frontend steps complete** (demo data, no backend).

## How to run
Open this folder in VS Code and start `index.html` with the Live Server extension.
ES modules do not load by double-clicking the file.

## 1. Folder structure
    ecommerce-project/
    ├── index.html
    ├── pages/    products, product-details, cart, login, signup,
    │             checkout, orders, account (.html)
    ├── css/      style.css, components.css, responsive.css
    ├── js/
    │   ├── main.js, ui.js, api.js, storage.js
    │   ├── products.js, cart.js, auth.js, orders.js
    │   ├── data/   mockProducts.js, mockOrders.js
    │   └── pages/  home, products, productDetails, cart, login, signup,
    │               checkout, orders, account, authForm, addressForm, orderCard (.js)
    ├── assets/   icons/logo.svg, images/
    └── PROJECT_DOCUMENTATION.md

## 2. Purpose of files
| File | Purpose |
|---|---|
| index.html | Homepage |
| pages/*.html | Page shells; content is drawn by the matching script |
| css/style.css | Design tokens and base styles |
| css/components.css | Components and page sections |
| css/responsive.css | Tablet and mobile rules |
| js/main.js | Header, footer, mobile menu, cart count, logout |
| js/ui.js | Shared HTML templates, messages, form helpers |
| js/api.js | Only source of products, users, orders, addresses |
| js/storage.js | Safe LocalStorage access (extra file: one place for errors) |
| js/products.js | Search, filter, sort, prices |
| js/cart.js | Cart logic and totals |
| js/auth.js | Demo session and validation |
| js/orders.js | Orders, addresses, address validation |
| js/data/mockProducts.js | 12 sample products |
| js/data/mockOrders.js | 2 sample orders |
| js/pages/*.js | UI for one page each (keeps main.js small) |
| js/pages/authForm.js | Shared login/signup form |
| js/pages/addressForm.js | Shared address fields |
| js/pages/orderCard.js | Order template |

## 3. Important names
- LocalStorage keys (`STORAGE_KEYS`): mybazaar.cartItems, .currentUser, .profiles, .orders, .addresses
- Constants: FREE_SHIPPING_LIMIT (999), SHIPPING_FEE (49), PAYMENT_METHODS, ADDRESS_RULES,
  REDIRECT_PAGES, MOCK_DELAY_MS, SITE_NAME, SORTERS
- URL parameters: search, category, sort, productId, next, placed
- Events: `cartchange` (window)
- HTML data attributes: data-root, data-page, data-action, data-product-id, data-address-id, data-step, data-image
- Payment values: cod, upi, card. Sort values: priceLowToHigh, priceHighToLow, ratingHighToLow, newest

## 4. Data structures
    Product:   productId, productName, description, price, originalPrice, image, images,
               category, stock, rating, isFeatured, isTrending, createdAt
    Cart item: productId, productName, price, image, quantity
    User:      userId, fullName, email
    Order:     orderId, userId, orderItems (cart item shape), totalAmount,
               orderStatus, createdAt, shippingAddress, paymentMethod
    Address:   addressId, userId, fullName, phone, street, city, state, pincode

Sample orders have no shippingAddress. Prices are whole rupees. totalAmount includes shipping.

## 5. Functions
| File | Function: responsibility |
|---|---|
| api.js | fetchProducts, fetchProductById: read products |
| api.js | registerUser, loginUser, updateUser: demo users (password ignored) |
| api.js | fetchOrders, createOrder: read and create orders, re-check prices and stock |
| api.js | fetchAddresses, saveAddress, deleteAddress: addresses |
| products.js | getAllProducts, getProductById: load products |
| products.js | getCategories, getFeaturedProducts, getTrendingProducts, getLatestProducts, getRelatedProducts |
| products.js | searchProducts, filterByCategory, sortProducts, getDiscountPercent, formatPrice |
| cart.js | getCartItems, addToCart, updateQuantity, removeFromCart, clearCart |
| cart.js | syncCartWithProducts: refresh price and stock; getCartCount, getCartTotals |
| auth.js | getCurrentUser, signup, login, logout, updateProfile, requireUser, getRedirectUrl |
| auth.js | validateFullName, validateEmail, validatePassword |
| orders.js | getOrders, placeOrder, getAddresses, storeAddress, removeAddress, formatDate |
| ui.js | renderHeader, renderFooter, escapeHtml, priceTemplate, productCardTemplate |
| ui.js | showToast, messageTemplate, loadInto, bindAddToCart, fieldTemplate, validateForm |
| storage.js | readStorage, writeStorage, removeStorage |
| main.js | setupMobileMenu, updateCartCount, initApp |
| pages | renderResults, updateUrl (products); renderCart, itemTemplate (cart) |
| pages | setupAuthForm, addressFieldsTemplate, readAddress, orderCardTemplate |
| pages | renderAccount, bindForms, addressTemplate (account); sectionTemplate (home) |

## 6. File communication
    Page script -> products/cart/auth/orders.js -> api.js -> mock data or storage.js
- Every page loads main.js, then its own script from js/pages/.
- Page scripts use ui.js for shared HTML.
- cart.js and auth.js use storage.js for browser-only state (cart, session).
- cart.js fires `cartchange`; main.js updates the header count.

## 7. Implemented features
Homepage (hero, categories, featured, trending, promos, latest), search, category filter,
sorting, product details with gallery and quantity, related products, cart with stock limits
and persistence, login/signup validation with password toggle, profile editing, address
add/edit/delete, order history, checkout with demo payment selection, loading/error/empty
states, responsive navigation and footer.

## 8. Pending / limitations
- No real authentication: any password of the right form is accepted and never stored.
- Login protection on checkout, orders and account is a UI convenience only.
- Data lives in one browser. Stock is not reduced after an order.
- No real payments, password reset, reviews, wishlist, pagination or admin panel.
- Images are placeholder drawings.
- Tested in Chromium only, not on real devices or other browsers.

## 9. Future API integration (endpoints are planned, not built)
| api.js function | Endpoint |
|---|---|
| fetchProducts / fetchProductById | GET /api/products, GET /api/products/:productId |
| registerUser / loginUser / updateUser | POST /api/auth/register, /login, PUT /api/users/me |
| fetchOrders / createOrder | GET /api/orders, POST /api/orders |
| fetchAddresses / saveAddress / deleteAddress | /api/addresses |

Replace the bodies in api.js with fetch() and throw ApiError for failed responses.
Also needed: send the password over HTTPS, use an HttpOnly session cookie, handle logout
on the server, and take userId from the session instead of the browser.
Small adjustment: sample orders are added inside fetchOrders and should be removed.

## 10. Future database (MongoDB)
Collections: products, users (hashed password, unique email), orders, addresses.
Map `_id` to productId, userId, orderId, addressId. The server must recalculate prices
and shipping, check stock and reduce it safely.
