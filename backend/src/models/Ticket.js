import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    userId: String,
    conversationId: String,
    reason: String,
    summary: String,
    status: { type: String, default: "open" },
  },
  { timestamps: true },
);
export default mongoose.model("Ticket", schema);
