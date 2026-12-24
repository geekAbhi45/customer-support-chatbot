import mongoose from "mongoose";
import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

let mongoReady = false;
let redisClient = null;

export async function ensureMongo() {
  if (mongoReady && mongoose.connection.readyState === 1) return;
  await mongoose.connect(process.env.MONGO_URI);
  mongoReady = true;
}

export async function ensureRedis() {
  if (redisClient && redisClient.isOpen) return redisClient;
  redisClient = createClient({ url: process.env.REDIS_URL });
  redisClient.on("error", (e) => console.error("Redis", e.message));
  await redisClient.connect();
  return redisClient;
}

export function getEnv() {
  return {
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGO_URI,
    redisUrl: process.env.REDIS_URL,
    rabbitUrl: process.env.RABBITMQ_URL,
    openaiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL || "gpt-6-luna",
    frontendUrl: process.env.FRONTEND_URL || "*",
  };
}
