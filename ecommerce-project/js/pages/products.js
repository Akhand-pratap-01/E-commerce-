import { getAllProducts, getCategories, searchProducts, filterByCategory, sortProducts } from "../products.js";
import { addToCart } from "../cart.js";
import { loadInto, productCardTemplate, bindAddToCart, messageTemplate, escapeHtml } from "../ui.js";

const container = document.querySelector("#products-content");
const params = new URLSearchParams(window.location.search);
const searchInput = document.querySelector(".search-form input");
const searchForm = document.querySelector(".search-form");

const filters = {
  search: params.get("search") || "",
  category: params.get("category") || "",
  sort: params.get("sort") || "",
};
searchInput.value = filters.search;

/** Keeps the address bar in step with the filters, so links can be shared. */
function updateUrl() {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

function renderResults(products) {
  const matches = sortProducts(
    filterByCategory(searchProducts(products, filters.search), filters.category), filters.sort);
  container.querySelector("#result-count").textContent = `${matches.length} product(s)`;
  container.querySelector("#product-list").innerHTML = matches.length
    ? `<div class="product-grid">${matches.map((product) => productCardTemplate(product, "..")).join("")}</div>`
    : messageTemplate("No products found", "Try a different search or category.");
}

loadInto(container, async () => {
  const products = await getAllProducts();
  const option = (value, label, selected) =>
    `<option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(label)}</option>`;

  container.innerHTML = `
    <div class="toolbar">
      <label>Category <select name="category">
        ${option("", "All categories", filters.category)}
        ${getCategories(products).map((category) => option(category, category, filters.category)).join("")}
      </select></label>
      <label>Sort by <select name="sort">
        ${option("", "Recommended", filters.sort)}
        ${option("priceLowToHigh", "Price: low to high", filters.sort)}
        ${option("priceHighToLow", "Price: high to low", filters.sort)}
        ${option("ratingHighToLow", "Top rated", filters.sort)}
        ${option("newest", "Newest", filters.sort)}
      </select></label>
      <span class="muted" id="result-count" role="status"></span>
    </div>
    <div id="product-list"></div>`;

  container.addEventListener("change", (event) => {
    if (!(event.target.name in filters)) return;
    filters[event.target.name] = event.target.value;
    updateUrl();
    renderResults(products);
  });

  const applySearch = () => {
    filters.search = searchInput.value.trim();
    updateUrl();
    renderResults(products);
  };
  searchInput.addEventListener("input", applySearch);
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applySearch();
  });

  bindAddToCart(container, products, addToCart);
  renderResults(products);
});
