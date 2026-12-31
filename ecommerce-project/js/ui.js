// Shared UI: everything that appears on more than one page.
import { formatPrice, getDiscountPercent } from "./products.js";

export const SITE_NAME = "MyBazaar";

const NAV_LINKS = [
  { label: "Home", path: "index.html" },
  { label: "All Products", path: "pages/products.html" },
  { label: "My Orders", path: "pages/orders.html" },
  { label: "My Account", path: "pages/account.html" },
];

const ICONS = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6"/>',
};

/** Returns an inline SVG icon by name. */
function getIcon(iconName) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[iconName]}</svg>`;
}

/**
 * Draws the header into #site-header.
 * rootPath is "." on the homepage and ".." inside pages/.
 */
export function renderHeader(rootPath, currentPage, user) {
  const navItems = NAV_LINKS.map(({ label, path }) => {
    const isCurrent = path.endsWith(currentPage) ? ' aria-current="page"' : "";
    return `<li><a href="${rootPath}/${path}"${isCurrent}>${label}</a></li>`;
  }).join("");

  document.querySelector("#site-header").innerHTML = `
    <div class="container header-row">
      <button type="button" class="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">${getIcon("menu")}</button>
      <a class="logo" href="${rootPath}/index.html">
        <img src="${rootPath}/assets/icons/logo.svg" alt="">${SITE_NAME}
      </a>
      <form class="search-form" action="${rootPath}/pages/products.html" role="search">
        <input type="search" name="search" placeholder="Search products" aria-label="Search products">
        <button type="submit">Search</button>
      </form>
      <div class="header-actions">
        ${user
          ? `<a class="user-name" href="${rootPath}/pages/account.html">Hi, ${escapeHtml(user.fullName.split(" ")[0])}</a>
             <button type="button" class="link-button" data-action="logout">Logout</button>`
          : `<a href="${rootPath}/pages/login.html">Login</a>
             <a class="button button-small signup-link" href="${rootPath}/pages/signup.html">Sign up</a>`}
        <a class="cart-link" href="${rootPath}/pages/cart.html" aria-label="Shopping cart">
          ${getIcon("cart")}<span class="cart-count">0</span>
        </a>
      </div>
    </div>
    <nav class="main-nav" id="main-nav">
      <ul class="container">${navItems}</ul>
    </nav>`;
}

/** Draws the footer into #site-footer. */
export function renderFooter(rootPath) {
  document.querySelector("#site-footer").innerHTML = `
    <div class="container footer-grid">
      <div>
        <h2>${SITE_NAME}</h2>
        <p>A learning project: a modern marketplace frontend.</p>
      </div>
      <div>
        <h2>Shop</h2>
        <ul>
          <li><a href="${rootPath}/pages/products.html">All Products</a></li>
          <li><a href="${rootPath}/pages/cart.html">Cart</a></li>
        </ul>
      </div>
      <div>
        <h2>Account</h2>
        <ul>
          <li><a href="${rootPath}/pages/login.html">Login</a></li>
          <li><a href="${rootPath}/pages/signup.html">Sign up</a></li>
          <li><a href="${rootPath}/pages/orders.html">My Orders</a></li>
        </ul>
      </div>
    </div>
    <p class="footer-bottom">&copy; ${new Date().getFullYear()} ${SITE_NAME}. Demo site, no real orders or payments.</p>`;
}

/** Makes user-provided text safe to put inside HTML. */
export function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
}

/** Price, crossed-out original price and discount. */
export function priceTemplate(product) {
  const discount = getDiscountPercent(product);
  return `<p class="price-row">
    <strong>${formatPrice(product.price)}</strong>
    ${discount ? `<s>${formatPrice(product.originalPrice)}</s><span class="discount">${discount}% off</span>` : ""}
  </p>`;
}

export function productCardTemplate(product, rootPath) {
  const url = `${rootPath}/pages/product-details.html?productId=${encodeURIComponent(product.productId)}`;
  const isSoldOut = product.stock < 1;
  return `<article class="product-card">
    <a href="${url}"><img src="${rootPath}/${product.image}" alt="${escapeHtml(product.productName)}" loading="lazy"></a>
    <div class="product-card-body">
      <p class="muted">${escapeHtml(product.category)}</p>
      <h3><a href="${url}">${escapeHtml(product.productName)}</a></h3>
      <p class="rating">&#9733; ${product.rating.toFixed(1)}</p>
      ${priceTemplate(product)}
      <button type="button" class="button button-small" data-action="add-to-cart" data-product-id="${product.productId}" ${isSoldOut ? "disabled" : ""}>
        ${isSoldOut ? "Out of stock" : "Add to cart"}
      </button>
    </div>
  </article>`;
}

/** Small message at the bottom of the screen. */
export function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toast.hideTimer);
  toast.hideTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

export function messageTemplate(title, text, linkText, link) {
  return `<section class="placeholder-card">
    <h2>${escapeHtml(title)}</h2>
    <p>${escapeHtml(text)}</p>
    ${link ? `<a class="button" href="${link}">${linkText}</a>` : ""}
  </section>`;
}

/**
 * Shows "Loading", runs the task, and shows an error with a retry button if it fails.
 */
export async function loadInto(container, task) {
  container.innerHTML = '<p class="loading" role="status">Loading...</p>';
  try {
    await task();
  } catch (error) {
    console.error(error);
    const text = error.name === "ApiError" ? error.message : "Please try again.";
    container.innerHTML = `${messageTemplate("Something went wrong", text)}<p class="center"><button type="button" class="button">Retry</button></p>`;
    container.querySelector("button").addEventListener("click", () => loadInto(container, task));
  }
}

/** Connects all "Add to cart" buttons inside a container. */
export function bindAddToCart(container, products, addToCart) {
  container.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="add-to-cart"]');
    if (!button) return;
    const product = products.find((item) => item.productId === button.dataset.productId);
    if (!product) return;
    const added = addToCart(product, 1);
    showToast(added ? `${product.productName} added to cart` : "No more stock available");
  });
}

/** Label, input and error message for a form. */
export function fieldTemplate({ name, label, type = "text", value = "", autocomplete = "off" }) {
  const toggle = type === "password"
    ? `<button type="button" class="link-button" data-action="toggle-password" aria-pressed="false" aria-label="Show ${label}">Show</button>` : "";
  return `<div class="field">
    <label for="${name}">${label}</label>
    <div class="input-row">
      <input id="${name}" name="${name}" type="${type}" value="${escapeHtml(value)}" autocomplete="${autocomplete}" aria-describedby="${name}-error">
      ${toggle}
    </div>
    <p class="field-error" id="${name}-error"></p>
  </div>`;
}

/** Shows errors under fields. Returns true when the whole form is valid. */
export function validateForm(form, rules) {
  let firstInvalid = null;
  for (const [name, validate] of Object.entries(rules)) {
    const input = form.elements[name];
    const error = validate(input.value, form);
    form.querySelector(`#${name}-error`).textContent = error;
    input.setAttribute("aria-invalid", String(Boolean(error)));
    if (error && !firstInvalid) firstInvalid = input;
  }
  firstInvalid?.focus();
  return !firstInvalid;
}
