// Sample order history shown to every demo user. Only api.js imports this.
export const mockOrders = [
  {
    orderId: "SAMPLE-1002",
    orderItems: [{ productId: "p007", productName: "Table Lamp", price: 899, image: "assets/images/lamp-1.svg", quantity: 1 }],
    totalAmount: 948,
    orderStatus: "Shipped",
    createdAt: "2026-12-18T09:30:00.000Z",
    paymentMethod: "cod",
  },
  {
    orderId: "SAMPLE-1001",
    orderItems: [
      { productId: "p010", productName: "JavaScript Basics", price: 399, image: "assets/images/jsbook-1.svg", quantity: 1 },
      { productId: "p004", productName: "Cotton T-Shirt", price: 499, image: "assets/images/tshirt-1.svg", quantity: 2 },
    ],
    totalAmount: 1397,
    orderStatus: "Delivered",
    createdAt: "2026-11-25T14:10:00.000Z",
    paymentMethod: "upi",
  },
];
