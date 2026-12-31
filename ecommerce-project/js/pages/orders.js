import { requireUser } from "../auth.js";
import { getOrders } from "../orders.js";
import { loadInto, escapeHtml } from "../ui.js";
import { orderCardTemplate } from "./orderCard.js";

const container = document.querySelector("#orders-content");
const user = requireUser("orders.html");
const placedId = new URLSearchParams(window.location.search).get("placed");

if (user) {
  loadInto(container, async () => {
    const orders = await getOrders(user.userId);
    const banner = orders.some((order) => order.orderId === placedId)
      ? `<p class="notice success">Demo order ${escapeHtml(placedId)} placed. Thank you!</p>` : "";
    container.innerHTML = banner + orders.map(orderCardTemplate).join("");
  });
}
