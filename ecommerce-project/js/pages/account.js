import { requireUser, getCurrentUser, updateProfile, validateFullName } from "../auth.js";
import { getOrders, getAddresses, storeAddress, removeAddress, ADDRESS_RULES, formatDate } from "../orders.js";
import { formatPrice } from "../products.js";
import { loadInto, fieldTemplate, validateForm, showToast, escapeHtml } from "../ui.js";
import { addressFieldsTemplate, readAddress } from "./addressForm.js";

const container = document.querySelector("#account-content");
const user = requireUser("account.html");

function addressTemplate(address) {
  return `<li class="address" data-address-id="${escapeHtml(address.addressId)}">
    <p><strong>${escapeHtml(address.fullName)}</strong> (${escapeHtml(address.phone)})<br>
    ${escapeHtml(address.street)}, ${escapeHtml(address.city)}, ${escapeHtml(address.state)} - ${escapeHtml(address.pincode)}</p>
    <button type="button" class="link-button" data-action="edit">Edit</button>
    <button type="button" class="link-button" data-action="delete">Delete</button>
  </li>`;
}

async function renderAccount() {
  const profile = getCurrentUser();
  const [orders, addresses] = await Promise.all([getOrders(profile.userId), getAddresses(profile.userId)]);

  container.innerHTML = `
    <div class="account-grid">
      <form class="panel" id="profile-form" novalidate>
        <h2>Profile</h2>
        ${fieldTemplate({ name: "profileName", label: "Full name", value: profile.fullName })}
        <p>Email: ${escapeHtml(profile.email)}</p>
        <p class="muted break">User ID: ${escapeHtml(profile.userId)}</p>
        <button type="submit" class="button button-small">Save name</button>
      </form>
      <section class="panel">
        <h2>Order history</h2>
        <ul>${orders.slice(0, 3).map((order) => `
          <li class="history"><span>${escapeHtml(order.orderId)}<br><small class="muted">${formatDate(order.createdAt)} &middot; ${escapeHtml(order.orderStatus)}</small></span><strong>${formatPrice(order.totalAmount)}</strong></li>`).join("")}</ul>
        <a href="orders.html">View all orders</a>
      </section>
      <section class="panel">
        <h2>Saved addresses</h2>
        <ul>${addresses.map(addressTemplate).join("") || "<li class='muted'>No address saved yet.</li>"}</ul>
      </section>
      <form class="panel" id="address-form" novalidate>
        <h2 id="address-title">Add address</h2>
        <div id="address-fields">${addressFieldsTemplate()}</div>
        <button type="submit" class="button button-small">Save address</button>
        <button type="button" class="link-button" data-action="clear">Clear</button>
      </form>
    </div>`;

  bindForms(profile, addresses);
}

/** Events are attached to the freshly drawn elements each time. */
function bindForms(profile, addresses) {
  const profileForm = container.querySelector("#profile-form");
  const addressForm = container.querySelector("#address-form");
  let editingId = "";

  const fillAddressForm = (address) => {
    editingId = address?.addressId || "";
    container.querySelector("#address-title").textContent = editingId ? "Edit address" : "Add address";
    container.querySelector("#address-fields").innerHTML = addressFieldsTemplate(address);
  };

  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateForm(profileForm, { profileName: validateFullName })) return;
    await updateProfile(profileForm.elements.profileName.value);
    showToast("Name saved");
    document.querySelector(".user-name").textContent = `Hi, ${getCurrentUser().fullName.split(" ")[0]}`;
  });

  addressForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateForm(addressForm, ADDRESS_RULES)) return;
    addressForm.querySelector('[type="submit"]').disabled = true;
    try {
      await storeAddress({ ...readAddress(addressForm), addressId: editingId, userId: profile.userId });
      showToast("Address saved");
      await renderAccount();
    } catch (error) {
      showToast(error.message);
      addressForm.querySelector('[type="submit"]').disabled = false;
    }
  });

  addressForm.querySelector('[data-action="clear"]').addEventListener("click", () => fillAddressForm());

  container.querySelectorAll("[data-address-id]").forEach((row) => {
    const address = addresses.find((item) => item.addressId === row.dataset.addressId);
    row.querySelector('[data-action="edit"]').addEventListener("click", () => {
      fillAddressForm(address);
      addressForm.elements.fullName.focus();
    });
    row.querySelector('[data-action="delete"]').addEventListener("click", async () => {
      if (!window.confirm("Delete this address?")) return;
      await removeAddress(address.addressId);
      await renderAccount();
    });
  });
}

if (user) loadInto(container, renderAccount);
