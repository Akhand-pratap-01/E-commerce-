// Demo session handling. This is NOT real security: the backend must do that.
import { registerUser, loginUser, updateUser } from "./api.js";
import { readStorage, writeStorage, removeStorage, STORAGE_KEYS } from "./storage.js";

const REDIRECT_PAGES = ["index.html", "checkout.html", "orders.html", "account.html", "cart.html"];

export function getCurrentUser() {
  const user = readStorage(STORAGE_KEYS.currentUser, null);
  return user && user.userId ? user : null;
}

/** Only userId, fullName and email are ever saved. */
function startSession({ userId, fullName, email }) {
  writeStorage(STORAGE_KEYS.currentUser, { userId, fullName, email });
}

export async function signup(details) {
  startSession(await registerUser(details));
}

export async function login(credentials) {
  startSession(await loginUser(credentials));
}

export async function updateProfile(fullName) {
  startSession(await updateUser({ ...getCurrentUser(), fullName }));
}

export function logout() {
  removeStorage(STORAGE_KEYS.currentUser);
}

/**
 * Returns the user, or sends the visitor to the login page and returns null.
 * For pages inside pages/.
 */
export function requireUser(pageName) {
  const user = getCurrentUser();
  if (!user) window.location.replace(`login.html?next=${pageName}`);
  return user;
}

/** URL to open after login. Only known pages are allowed. */
export function getRedirectUrl(search = window.location.search) {
  const next = new URLSearchParams(search).get("next");
  if (!REDIRECT_PAGES.includes(next)) return "account.html";
  return next === "index.html" ? "../index.html" : next;
}

// ----- Validation: each returns an error message, or "" if valid -----
export function validateFullName(value) {
  return value.trim().length >= 2 ? "" : "Please enter your full name.";
}

export function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Please enter a valid email, like name@example.com.";
}

export function validatePassword(value) {
  return value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value)
    ? "" : "Use at least 8 characters with a letter and a number.";
}
