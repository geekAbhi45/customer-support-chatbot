import { Router } from "express";
import { chat } from "../services/agent.js";
const router = Router();
router.post("/", async (req, res, next) => {
  try {
    const { message, conversationId, userId = "demo-user-1" } = req.body;
    if (!message?.trim())
      return res.status(400).json({ message: "message is required" });
    res.json(await chat({ message, conversationId, userId }));
  } catch (e) {
    next(e);
  }
});
export default router;
