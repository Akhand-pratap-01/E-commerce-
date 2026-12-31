// One order, as shown on the orders page.
import { formatPrice } from "../products.js";
import { formatDate, PAYMENT_METHODS } from "../orders.js";
import { escapeHtml } from "../ui.js";

export function orderCardTemplate(order) {
  const isSample = order.orderId.startsWith("SAMPLE-");
  return `<article class="panel order">
    <header>
      <div><h2>${escapeHtml(order.orderId)}</h2>
        <p class="muted">${formatDate(order.createdAt)} &middot; ${escapeHtml(PAYMENT_METHODS[order.paymentMethod] || "")}${isSample ? " &middot; Sample order" : ""}</p></div>
      <span class="status">${escapeHtml(order.orderStatus)}</span>
    </header>
    <ul>${order.orderItems.map((item) => `
      <li class="line-item">
        <img src="../${escapeHtml(item.image)}" alt="">
        <div class="line-info"><h3>${escapeHtml(item.productName)}</h3><p class="muted">Quantity: ${item.quantity}</p></div>
        <strong>${formatPrice(item.price * item.quantity)}</strong>
      </li>`).join("")}</ul>
    <p class="order-total">Total: <strong>${formatPrice(order.totalAmount)}</strong></p>
  </article>`;
}
