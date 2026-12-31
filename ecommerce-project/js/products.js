// Product logic. No HTML here: pages decide how to show the results.
import { fetchProducts, fetchProductById } from "./api.js";

const SORTERS = {
  priceLowToHigh: (a, b) => a.price - b.price,
  priceHighToLow: (a, b) => b.price - a.price,
  ratingHighToLow: (a, b) => b.rating - a.rating,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

export function getAllProducts() {
  return fetchProducts();
}

export function getProductById(productId) {
  return fetchProductById(productId);
}

/** Unique category names, taken from the product list. */
export function getCategories(products) {
  return [...new Set(products.map((product) => product.category))];
}

export function getFeaturedProducts(products) {
  return products.filter((product) => product.isFeatured);
}

export function getTrendingProducts(products) {
  return products.filter((product) => product.isTrending);
}

/** Newest products first, limited to `limit` items. */
export function getLatestProducts(products, limit = 4) {
  return sortProducts(products, "newest").slice(0, limit);
}

/** Other products from the same category. */
export function getRelatedProducts(products, currentProduct, limit = 4) {
  return products
    .filter((product) => product.category === currentProduct.category
      && product.productId !== currentProduct.productId)
    .slice(0, limit);
}

/** Case-insensitive search in name, description and category. */
export function searchProducts(products, searchText = "") {
  const query = searchText.trim().toLowerCase();
  if (!query) return products;
  return products.filter((product) =>
    `${product.productName} ${product.description} ${product.category}`
      .toLowerCase()
      .includes(query));
}

/** An empty category means "all categories". */
export function filterByCategory(products, category = "") {
  if (!category) return products;
  return products.filter((product) => product.category === category);
}

/** Returns a new sorted array; the original is not changed. */
export function sortProducts(products, sortBy) {
  const sorter = SORTERS[sortBy];
  return sorter ? [...products].sort(sorter) : [...products];
}

export function getDiscountPercent({ price, originalPrice }) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/** 2499 -> "₹2,499" */
export function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(amount);
}
