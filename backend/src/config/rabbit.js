import amqp from "amqplib";
import { env } from "./env.js";
let channel;
export async function connectRabbit() {
  const conn = await amqp.connect(env.rabbitUrl);
  channel = await conn.createChannel();
  await channel.assertQueue("support-events", { durable: true });
  console.log("RabbitMQ connected");
}
export function publishSupportEvent(event) {
  if (!channel) {
    console.log("RabbitMQ not connected, skipping event:", event.type);
    return;
  }
  channel.sendToQueue("support-events", Buffer.from(JSON.stringify(event)), {
    persistent: true,
  });
}
