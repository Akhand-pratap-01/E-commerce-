import { getAllProducts, getCategories, getFeaturedProducts, getTrendingProducts, getLatestProducts } from "../products.js";
import { addToCart } from "../cart.js";
import { loadInto, productCardTemplate, bindAddToCart, escapeHtml } from "../ui.js";

const container = document.querySelector("#home-content");

function sectionTemplate(title, products) {
  return `<section class="section">
    <div class="section-heading"><h2>${title}</h2><a href="pages/products.html">View all</a></div>
    <div class="product-grid">${products.map((product) => productCardTemplate(product, ".")).join("")}</div>
  </section>`;
}

loadInto(container, async () => {
  const products = await getAllProducts();
  const categoryLinks = getCategories(products).map((category) =>
    `<a class="category-card" href="pages/products.html?category=${encodeURIComponent(category)}">${escapeHtml(category)}</a>`).join("");

  container.innerHTML = `
    <section class="section"><h2>Shop by category</h2><div class="category-grid">${categoryLinks}</div></section>
    ${sectionTemplate("Featured products", getFeaturedProducts(products).slice(0, 4))}
    <section class="promo-grid">
      <a class="promo" href="pages/products.html?category=Books"><h2>Learn something new</h2><p>Explore our books &rarr;</p></a>
      <a class="promo promo-alt" href="pages/products.html?category=Home"><h2>Refresh your space</h2><p>Shop home items &rarr;</p></a>
    </section>
    ${sectionTemplate("Trending now", getTrendingProducts(products).slice(0, 4))}
    ${sectionTemplate("Latest arrivals", getLatestProducts(products, 4))}`;
  bindAddToCart(container, products, addToCart);
});
