import { getAllProducts, formatPrice } from "../products.js";
import { getCartItems, getCartTotals, updateQuantity, removeFromCart, syncCartWithProducts, FREE_SHIPPING_LIMIT } from "../cart.js";
import { loadInto, messageTemplate, escapeHtml } from "../ui.js";

const container = document.querySelector("#cart-content");

function itemTemplate(item) {
  const name = escapeHtml(item.productName);
  return `<li class="line-item" data-product-id="${escapeHtml(item.productId)}">
    <img src="../${escapeHtml(item.image)}" alt="">
    <div class="line-info">
      <h3><a href="product-details.html?productId=${encodeURIComponent(item.productId)}">${name}</a></h3>
      <p class="muted">${formatPrice(item.price)} each</p>
      <div class="quantity">
        <button type="button" data-step="-1" aria-label="Decrease ${name}" ${item.quantity <= 1 ? "disabled" : ""}>&minus;</button>
        <span>${item.quantity}</span>
        <button type="button" data-step="1" aria-label="Increase ${name}">+</button>
      </div>
      <button type="button" class="link-button" data-action="remove">Remove</button>
    </div>
    <strong>${formatPrice(item.price * item.quantity)}</strong>
  </li>`;
}

function renderCart() {
  const cartItems = getCartItems();
  if (!cartItems.length) {
    container.innerHTML = messageTemplate("Your cart is empty", "Add some products to see them here.", "Continue shopping", "products.html");
    return;
  }
  const { subtotal, shippingFee, totalAmount } = getCartTotals(cartItems);
  container.innerHTML = `
    <div class="split">
      <ul class="panel">${cartItems.map(itemTemplate).join("")}</ul>
      <aside class="panel summary">
        <h2>Summary</h2>
        <p><span>Subtotal</span><span>${formatPrice(subtotal)}</span></p>
        <p><span>Shipping</span><span>${shippingFee ? formatPrice(shippingFee) : "Free"}</span></p>
        <p class="total"><span>Total</span><span>${formatPrice(totalAmount)}</span></p>
        <p class="muted">Free shipping from ${formatPrice(FREE_SHIPPING_LIMIT)} (demo rule)</p>
        <a class="button" href="checkout.html">Proceed to checkout</a>
        <a href="products.html">Continue shopping</a>
      </aside>
    </div>`;
}

loadInto(container, async () => {
  const products = await getAllProducts();
  syncCartWithProducts(products);
  renderCart();

  container.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    const row = button?.closest("[data-product-id]");
    if (!row) return;
    const { productId } = row.dataset;
    const step = Number(button.dataset.step);
    if (button.dataset.action === "remove") {
      removeFromCart(productId);
    } else if (step) {
      const item = getCartItems().find((entry) => entry.productId === productId);
      const product = products.find((entry) => entry.productId === productId);
      updateQuantity(productId, item.quantity + step, product.stock);
    }
    renderCart();
    // Keep keyboard focus on the same button after redrawing.
    if (step) container.querySelector(`[data-product-id="${productId}"] [data-step="${step}"]`)?.focus();
  });
  window.addEventListener("storage", renderCart);
});
