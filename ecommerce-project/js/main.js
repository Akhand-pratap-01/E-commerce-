// App startup: runs on every page, before the page's own script.
import { renderHeader, renderFooter } from "./ui.js";
import { getCurrentUser, logout } from "./auth.js";
import { getCartCount } from "./cart.js";

/** Opens and closes the mobile menu (button or Escape key). */
function setupMobileMenu() {
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector("#main-nav");

  const setMenuOpen = (isOpen) => {
    mainNav.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  };

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!mainNav.classList.contains("is-open"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });
}

function updateCartCount() {
  document.querySelector(".cart-count").textContent = getCartCount();
}

/** Builds the shared layout and attaches its events. */
function initApp() {
  const { root: rootPath, page: currentPage } = document.body.dataset;
  renderHeader(rootPath, currentPage, getCurrentUser());
  renderFooter(rootPath);
  setupMobileMenu();
  updateCartCount();

  window.addEventListener("cartchange", updateCartCount);
  window.addEventListener("storage", updateCartCount); // another tab changed the cart

  document.querySelector('[data-action="logout"]')?.addEventListener("click", () => {
    logout();
    window.location.href = `${rootPath}/index.html`;
  });
}

initApp();
