// Shopping cart logic. No HTML here.
import { readStorage, writeStorage, STORAGE_KEYS } from "./storage.js";

export const FREE_SHIPPING_LIMIT = 999; // demo rule
export const SHIPPING_FEE = 49; // demo rule

export function getCartItems() {
  return readStorage(STORAGE_KEYS.cartItems, []).filter(
    (item) => item && item.productId && item.quantity > 0 && Number.isFinite(item.price));
}

/** Saves the cart and tells the page that it changed. */
function saveCart(cartItems) {
  writeStorage(STORAGE_KEYS.cartItems, cartItems);
  window.dispatchEvent(new CustomEvent("cartchange"));
}

/**
 * Adds a product without going over its stock.
 * Returns how many units were actually added.
 */
export function addToCart(product, quantity = 1) {
  const cartItems = getCartItems();
  const existing = cartItems.find((item) => item.productId === product.productId);
  const inCart = existing ? existing.quantity : 0;
  const added = Math.max(0, Math.min(Math.floor(quantity), product.stock - inCart));
  if (added === 0) return 0;

  if (existing) {
    existing.quantity += added;
  } else {
    const { productId, productName, price, image } = product;
    cartItems.push({ productId, productName, price, image, quantity: added });
  }
  saveCart(cartItems);
  return added;
}

/** Sets a quantity between 1 and maxStock. */
export function updateQuantity(productId, quantity, maxStock) {
  const cartItems = getCartItems();
  const item = cartItems.find((entry) => entry.productId === productId);
  if (!item) return;
  item.quantity = Math.max(1, Math.min(quantity, maxStock));
  saveCart(cartItems);
}

export function removeFromCart(productId) {
  saveCart(getCartItems().filter((item) => item.productId !== productId));
}

export function clearCart() {
  saveCart([]);
}

/** Refreshes names, prices and stock limits from the latest product list. */
export function syncCartWithProducts(products) {
  const cartItems = getCartItems().flatMap((item) => {
    const product = products.find((entry) => entry.productId === item.productId);
    if (!product || product.stock < 1) return [];
    const { productId, productName, price, image, stock } = product;
    return [{ productId, productName, price, image, quantity: Math.min(item.quantity, stock) }];
  });
  saveCart(cartItems);
  return cartItems;
}

export function getCartCount() {
  return getCartItems().reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartTotals(cartItems = getCartItems()) {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT ? 0 : SHIPPING_FEE;
  return { subtotal, shippingFee, totalAmount: subtotal + shippingFee };
}
