// Order and address logic. No HTML here.
import { fetchOrders, createOrder, fetchAddresses, saveAddress, deleteAddress } from "./api.js";
import { getCartItems, getCartTotals, clearCart } from "./cart.js";

export const PAYMENT_METHODS = {
  cod: "Cash on Delivery",
  upi: "UPI (demo)",
  card: "Credit or Debit Card (demo)",
};

export function getOrders(userId) {
  return fetchOrders(userId);
}

/** Creates an order from the cart, then empties the cart. */
export async function placeOrder({ userId, shippingAddress, paymentMethod }) {
  const orderItems = getCartItems();
  const { shippingFee } = getCartTotals(orderItems);
  const order = await createOrder({ userId, orderItems, shippingAddress, paymentMethod, shippingFee });
  clearCart();
  return order;
}

export function getAddresses(userId) {
  return fetchAddresses(userId);
}

export function storeAddress(address) {
  return saveAddress(address);
}

export function removeAddress(addressId) {
  return deleteAddress(addressId);
}

export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Rules for the shipping address form. */
export const ADDRESS_RULES = {
  fullName: (value) => (value.trim().length >= 2 ? "" : "Please enter the receiver's name."),
  phone: (value) => (/^[6-9]\d{9}$/.test(value.trim()) ? "" : "Enter a 10-digit mobile number."),
  street: (value) => (value.trim().length >= 5 ? "" : "Please enter house number and street."),
  city: (value) => (value.trim().length >= 2 ? "" : "Please enter a city."),
  state: (value) => (value.trim().length >= 2 ? "" : "Please enter a state."),
  pincode: (value) => (/^[1-9]\d{5}$/.test(value.trim()) ? "" : "Enter a 6-digit PIN code."),
};
