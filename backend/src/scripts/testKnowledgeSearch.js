import "dotenv/config";

import mongoose from "mongoose";
import { searchKnowledgeBase } from "../services/knowledgeSearch.js";

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

const TEST_QUESTIONS = [
  "Can I return my shoes after 5 days?",
  "How long does a refund take?",
  "Can I cancel my order after it has shipped?",
  "How long does standard shipping take?",
  "What does the product warranty cover?",
];

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing from backend/.env");
  }

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI or MONGO_URI is missing from backend/.env");
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB Atlas");

    for (const question of TEST_QUESTIONS) {
      console.log("\n========================================");
      console.log(`Question: ${question}`);
      console.log("========================================");

      const searchResult = await searchKnowledgeBase(question, 3);

      console.log(`Relevant evidence found: ${searchResult.found}`);
      console.log(`Best raw score: ${searchResult.bestScore}`);

      if (!searchResult.found) {
        console.log("No sufficiently relevant policy chunks found.");
        continue;
      }

      searchResult.results.forEach((result, index) => {
        console.log(`\nResult ${index + 1}`);
        console.log(`Source: ${result.source}`);
        console.log(`Title: ${result.title}`);
        console.log(`Score: ${result.score.toFixed(4)}`);
        console.log(`Text: ${result.text}`);
      });
    }
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("\nDisconnected from MongoDB Atlas");
    }
  }
}

main().catch((error) => {
  console.error("\nKnowledge search test failed:");
  console.error(error);
  process.exitCode = 1;
});
