// All LocalStorage access goes through this file.
export const STORAGE_KEYS = {
  cartItems: "mybazaar.cartItems",
  currentUser: "mybazaar.currentUser",
  profiles: "mybazaar.profiles",
  orders: "mybazaar.orders",
  addresses: "mybazaar.addresses",
};

/** Reads JSON. Returns fallback if missing, damaged, blocked or the wrong type. */
export function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value === null) return fallback;
    if (Array.isArray(fallback) !== Array.isArray(value)) return fallback;
    return value;
  } catch {
    return fallback;
  }
}

/** Saves JSON. Returns false if the browser refuses. */
export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing to do if storage is blocked.
  }
}
