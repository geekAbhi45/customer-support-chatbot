import dotenv from "dotenv";
dotenv.config();
export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI,
  redisUrl: process.env.REDIS_URL,
  rabbitUrl: process.env.RABBITMQ_URL,
  openaiKey: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_MODEL || "gpt-6-luna",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
};
const required = process.env.VERCEL
  ? ["mongoUri", "openaiKey"]
  : ["mongoUri", "redisUrl", "rabbitUrl", "openaiKey"];
for (const [key, value] of Object.entries(env))
  if (required.includes(key) && !value)
    throw new Error(`Missing environment variable for ${key}`);
