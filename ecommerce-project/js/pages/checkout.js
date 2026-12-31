import { requireUser } from "../auth.js";
import { getAllProducts, formatPrice } from "../products.js";
import { getCartItems, getCartTotals, syncCartWithProducts } from "../cart.js";
import { placeOrder, getAddresses, ADDRESS_RULES, PAYMENT_METHODS } from "../orders.js";
import { loadInto, messageTemplate, validateForm, showToast, escapeHtml } from "../ui.js";
import { addressFieldsTemplate, readAddress } from "./addressForm.js";

const container = document.querySelector("#checkout-content");
const user = requireUser("checkout.html");

if (user) {
  loadInto(container, async () => {
    const [products, addresses] = await Promise.all([getAllProducts(), getAddresses(user.userId)]);
    syncCartWithProducts(products);
    const cartItems = getCartItems();
    if (!cartItems.length) {
      container.innerHTML = messageTemplate("Your cart is empty", "Add products before checkout.", "Browse products", "products.html");
      return;
    }
    const { subtotal, shippingFee, totalAmount } = getCartTotals(cartItems);

    container.innerHTML = `
      <form class="split" novalidate>
        <div class="panel">
          <h2>Shipping address</h2>
          ${addressFieldsTemplate(addresses[0] || { fullName: user.fullName })}
          <h2>Payment method</h2>
          ${Object.entries(PAYMENT_METHODS).map(([value, label], index) => `
            <label class="radio"><input type="radio" name="paymentMethod" value="${value}" ${index === 0 ? "checked" : ""}> ${label}</label>`).join("")}
          <p class="notice">No real payment is taken and no card or UPI details are asked.</p>
        </div>
        <aside class="panel summary">
          <h2>Order summary</h2>
          ${cartItems.map((item) => `<p><span>${escapeHtml(item.productName)} &times; ${item.quantity}</span><span>${formatPrice(item.price * item.quantity)}</span></p>`).join("")}
          <hr>
          <p><span>Subtotal</span><span>${formatPrice(subtotal)}</span></p>
          <p><span>Shipping</span><span>${shippingFee ? formatPrice(shippingFee) : "Free"}</span></p>
          <p class="total"><span>Total</span><span>${formatPrice(totalAmount)}</span></p>
          <button type="submit" class="button">Place demo order</button>
        </aside>
      </form>`;

    const form = container.querySelector("form");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!validateForm(form, ADDRESS_RULES)) return;
      const button = form.querySelector('[type="submit"]');
      button.disabled = true;
      button.textContent = "Placing order...";
      try {
        const order = await placeOrder({
          userId: user.userId,
          shippingAddress: readAddress(form),
          paymentMethod: form.elements.paymentMethod.value,
        });
        window.location.href = `orders.html?placed=${order.orderId}`;
      } catch (error) {
        showToast(error.message);
        button.disabled = false;
        button.textContent = "Place demo order";
      }
    });
  });
}
