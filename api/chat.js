import { ensureMongo } from "./_lib/connections.js";
import { chat } from "../backend/src/services/agent.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await ensureMongo();

    const { message, conversationId, userId = "demo-user-1" } = req.body;
    if (!message?.trim()) {
      return res.status(400).json({ message: "message is required" });
    }

    const result = await chat({ message, conversationId, userId });
    return res.json(result);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: "Internal server error" });
  }
}
