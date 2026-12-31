import { getAllProducts, getProductById, getRelatedProducts } from "../products.js";
import { addToCart } from "../cart.js";
import { loadInto, productCardTemplate, priceTemplate, bindAddToCart, showToast, escapeHtml } from "../ui.js";

const container = document.querySelector("#details-content");
const productId = new URLSearchParams(window.location.search).get("productId");

loadInto(container, async () => {
  const [product, products] = await Promise.all([getProductById(productId), getAllProducts()]);
  const related = getRelatedProducts(products, product);
  const name = escapeHtml(product.productName);
  const isSoldOut = product.stock < 1;
  document.title = `${product.productName} | MyBazaar`;

  container.innerHTML = `
    <section class="details panel">
      <div>
        <img class="main-image" src="../${product.image}" alt="${name}">
        <div class="thumbnails">${product.images.map((image, index) => `
          <button type="button" data-image="../${image}" aria-label="View image ${index + 1}" aria-pressed="${index === 0}">
            <img src="../${image}" alt="">
          </button>`).join("")}</div>
      </div>
      <div>
        <p class="muted">${escapeHtml(product.category)}</p>
        <h1>${name}</h1>
        <p class="rating">&#9733; ${product.rating.toFixed(1)}</p>
        ${priceTemplate(product)}
        <p>${escapeHtml(product.description)}</p>
        <p class="stock">${isSoldOut ? "Out of stock" : `In stock: ${product.stock}`}</p>
        <div class="quantity">
          <button type="button" data-step="-1" aria-label="Decrease quantity">&minus;</button>
          <input type="number" id="quantity" min="1" max="${product.stock}" value="1" aria-label="Quantity">
          <button type="button" data-step="1" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="button" id="details-add" ${isSoldOut ? "disabled" : ""}>Add to cart</button>
      </div>
    </section>
    ${related.length ? `<section class="section" id="related"><h2>Related products</h2>
      <div class="product-grid">${related.map((item) => productCardTemplate(item, "..")).join("")}</div></section>` : ""}`;

  const quantityInput = container.querySelector("#quantity");
  const readQuantity = () =>
    Math.max(1, Math.min(Math.floor(Number(quantityInput.value)) || 1, product.stock || 1));

  quantityInput.addEventListener("change", () => { quantityInput.value = readQuantity(); });

  container.querySelector(".details").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.image) {
      container.querySelector(".main-image").src = button.dataset.image;
      container.querySelectorAll("[data-image]").forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)));
    } else if (button.dataset.step) {
      quantityInput.value = readQuantity() + Number(button.dataset.step);
      quantityInput.value = readQuantity();
    } else if (button.id === "details-add") {
      const added = addToCart(product, readQuantity());
      showToast(added ? `${added} added to cart` : "All available stock is already in your cart");
    }
  });

  const relatedSection = container.querySelector("#related");
  if (relatedSection) bindAddToCart(relatedSection, related, addToCart);
});
