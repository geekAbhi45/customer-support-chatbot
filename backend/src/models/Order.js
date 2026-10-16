import mongoose from "mongoose";
const schema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  userId: String,
  status: String,
  total: Number,
  items: [{ name: String, qty: Number }],
  estimatedDelivery: String,
});
export default mongoose.model("Order", schema);
