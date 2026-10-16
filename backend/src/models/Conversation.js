import mongoose from "mongoose";
const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant", "tool"], required: true },
    content: { type: String, required: true },
    toolName: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);
const schema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    messages: [messageSchema],
    status: { type: String, enum: ["open", "human"], default: "open" },
  },
  { timestamps: true },
);
export default mongoose.model("Conversation", schema);
