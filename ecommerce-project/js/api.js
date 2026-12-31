// The only place the app gets or sends data.
// Today it uses mock data and LocalStorage; later these bodies call the backend.
import { mockProducts } from "./data/mockProducts.js";
import { mockOrders } from "./data/mockOrders.js";
import { readStorage, writeStorage, STORAGE_KEYS } from "./storage.js";

const MOCK_DELAY_MS = 300;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Returns a copy of the data after a short delay. */
function respond(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), MOCK_DELAY_MS);
  });
}

function save(key, value) {
  if (!writeStorage(key, value)) throw new ApiError("Could not save in this browser", 500);
}

/** Makes the same userId for the same email (demo only, not secure). */
function createUserId(email) {
  return `u_${encodeURIComponent(email)}`;
}

// ----- Products -----
export function fetchProducts() {
  return respond(mockProducts);
}

export async function fetchProductById(productId) {
  const product = await respond(mockProducts.find((item) => item.productId === productId));
  if (!product) throw new ApiError("Product not found", 404);
  return product;
}

// ----- Users (demo: the password is never stored or checked) -----
export async function registerUser({ fullName, email }) {
  const normalEmail = email.trim().toLowerCase();
  const user = { userId: createUserId(normalEmail), fullName: fullName.trim(), email: normalEmail };
  const profiles = readStorage(STORAGE_KEYS.profiles, {});
  profiles[user.userId] = user;
  save(STORAGE_KEYS.profiles, profiles);
  return respond(user);
}

export function loginUser({ email }) {
  const normalEmail = email.trim().toLowerCase();
  const userId = createUserId(normalEmail);
  const saved = readStorage(STORAGE_KEYS.profiles, {})[userId];
  return respond(saved || { userId, fullName: normalEmail.split("@")[0], email: normalEmail });
}

export function updateUser(user) {
  return registerUser(user);
}

// ----- Orders -----
export function fetchOrders(userId) {
  const placed = readStorage(STORAGE_KEYS.orders, []).filter((order) => order.userId === userId);
  const samples = mockOrders.map((order) => ({ ...order, userId }));
  return respond([...placed, ...samples]);
}

/** Prices are taken from the product list, as a real server must do. */
export async function createOrder({ userId, orderItems, shippingAddress, paymentMethod, shippingFee }) {
  if (!orderItems.length) throw new ApiError("Your cart is empty", 400);
  const checkedItems = orderItems.map((item) => {
    const product = mockProducts.find((entry) => entry.productId === item.productId);
    if (!product || item.quantity > product.stock) {
      throw new ApiError(`${item.productName} is not available in that quantity`, 409);
    }
    const { productId, productName, price, image } = product;
    return { productId, productName, price, image, quantity: item.quantity };
  });
  const itemsTotal = checkedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    orderId: `ORD-${Date.now()}`,
    userId,
    orderItems: checkedItems,
    totalAmount: itemsTotal + shippingFee,
    orderStatus: "Placed",
    createdAt: new Date().toISOString(),
    shippingAddress,
    paymentMethod,
  };
  save(STORAGE_KEYS.orders, [order, ...readStorage(STORAGE_KEYS.orders, [])]);
  return respond(order);
}

// ----- Addresses -----
export function fetchAddresses(userId) {
  return respond(readStorage(STORAGE_KEYS.addresses, []).filter((item) => item.userId === userId));
}

export function saveAddress(address) {
  const addresses = readStorage(STORAGE_KEYS.addresses, []);
  const saved = { ...address, addressId: address.addressId || `a_${Date.now()}` };
  const index = addresses.findIndex((item) => item.addressId === saved.addressId);
  if (index === -1) addresses.push(saved);
  else addresses[index] = saved;
  save(STORAGE_KEYS.addresses, addresses);
  return respond(saved);
}

export function deleteAddress(addressId) {
  save(STORAGE_KEYS.addresses,
    readStorage(STORAGE_KEYS.addresses, []).filter((item) => item.addressId !== addressId));
  return respond(true);
}
