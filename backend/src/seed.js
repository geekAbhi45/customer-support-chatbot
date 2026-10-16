import { connectDb } from "./config/db.js";
import Order from "./models/Order.js";
await connectDb();
await Order.deleteMany({ userId: "demo-user-1" });
await Order.insertMany([
  {
    orderId: "ORD-1001",
    userId: "demo-user-1",
    status: "OUT_FOR_DELIVERY",
    total: 1499,
    items: [{ name: "Wireless Headphones", qty: 1 }],
    estimatedDelivery: "Today",
  },
  {
    orderId: "ORD-1002",
    userId: "demo-user-1",
    status: "DELIVERED",
    total: 799,
    items: [{ name: "USB-C Hub", qty: 1 }],
    estimatedDelivery: "Delivered yesterday",
  },
]);
console.log("Demo orders seeded");
process.exit(0);
