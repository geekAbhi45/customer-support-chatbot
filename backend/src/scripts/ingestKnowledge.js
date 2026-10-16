
import "dotenv/config";

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import OpenAI from "openai";

import KnowledgeChunk from "../models/KnowledgeChunk.js";
import chunkText from "../services/chunkText.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const KNOWLEDGE_DIR = path.resolve(__dirname, "../../knowledge");
const BATCH_SIZE = 50;

const EMBEDDING_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

function getTitle(text, filename) {
  const heading = text.match(/^#\s+(.+)$/m);
  return heading ? heading[1].trim() : filename;
}

async function generateEmbeddings(texts, openai) {
  if (texts.length === 0) return [];

  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: texts,
  });

  const sorted = response.data.sort((a, b) => a.index - b.index);

  if (sorted.length !== texts.length) {
    throw new Error("Embedding count does not match input count");
  }

  return sorted.map((item) => item.embedding);
}

async function ingestFile(filename, openai) {
  const filePath = path.join(KNOWLEDGE_DIR, filename);
  const rawText = await fs.readFile(filePath, "utf8");

  const source = filename;
  const title = getTitle(rawText, filename);
  const chunks = chunkText(rawText);

  // Avoid accidentally deleting a document because its content is empty.
  if (chunks.length === 0) {
    throw new Error(
      `No chunks generated for ${filename}. Existing chunks were not removed.`
    );
  }

  const existingChunks = await KnowledgeChunk.find({ source })
    .select("chunkIndex text embedding")
    .lean();

  const existingByIndex = new Map(
    existingChunks.map((item) => [item.chunkIndex, item])
  );

  const records = new Array(chunks.length);
  const changedChunks = [];
  let reusedEmbeddings = 0;

  // Reuse embeddings when the text at the same chunk index is unchanged.
  for (let i = 0; i < chunks.length; i++) {
    const existing = existingByIndex.get(i);

    if (
      existing &&
      existing.text === chunks[i] &&
      Array.isArray(existing.embedding) &&
      existing.embedding.length === 1536
    ) {
      records[i] = {
        source,
        title,
        chunkIndex: i,
        text: chunks[i],
        embedding: existing.embedding,
      };

      reusedEmbeddings++;
    } else {
      changedChunks.push({ index: i, text: chunks[i] });
    }
  }

  console.log(
    `${filename}: ${chunks.length} chunks; ` +
      `${reusedEmbeddings} embeddings reusable; ` +
      `${changedChunks.length} need embedding generation`
  );

  // Generate embeddings before writing or deleting anything.
  for (let i = 0; i < changedChunks.length; i += BATCH_SIZE) {
    const batch = changedChunks.slice(i, i + BATCH_SIZE);
    const embeddings = await generateEmbeddings(
      batch.map((item) => item.text),
      openai
    );

    for (let j = 0; j < batch.length; j++) {
      const item = batch[j];

      if (embeddings[j].length !== 1536) {
        throw new Error(
          `Unexpected embedding dimensions for ${filename}, chunk ${item.index}`
        );
      }

      records[item.index] = {
        source,
        title,
        chunkIndex: item.index,
        text: item.text,
        embedding: embeddings[j],
      };
    }
  }

  // Upsert current chunks. The unique index on source + chunkIndex
  // prevents duplicate chunk records.
  const operations = records.map((record) => ({
    updateOne: {
      filter: {
        source: record.source,
        chunkIndex: record.chunkIndex,
      },
      update: { $set: record },
      upsert: true,
    },
  }));

  const writeResult = await KnowledgeChunk.bulkWrite(operations, {
    ordered: true,
  });

  // Only remove obsolete chunks after all current chunks were written.
  const cleanupResult = await KnowledgeChunk.deleteMany({
    source,
    chunkIndex: { $gte: chunks.length },
  });

  const summary = {
    source,
    chunks: chunks.length,
    inserted: writeResult.upsertedCount,
    updated: writeResult.modifiedCount,
    reusedEmbeddings,
    removedStaleChunks: cleanupResult.deletedCount,
  };

  console.log("Ingestion result:", summary);

  return summary;
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing from backend/.env");
  }

  const mongoUri =
    process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("Set MONGO_URI or MONGODB_URI in backend/.env");
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB Atlas");

  try {
    const files = await fs.readdir(KNOWLEDGE_DIR);

    const markdownFiles = files
      .filter((file) => file.toLowerCase().endsWith(".md"))
      .sort();

    if (markdownFiles.length === 0) {
      throw new Error(
        `No Markdown files found in ${KNOWLEDGE_DIR}; refusing to sync an empty directory`
      );
    }

    const summaries = [];

    // If any document fails, stop. Do not perform global stale-source cleanup.
    for (const filename of markdownFiles) {
      summaries.push(await ingestFile(filename, openai));
    }

    console.log("\nKnowledge ingestion completed successfully.");
    console.table(summaries);
    console.log(
      `Total current chunks: ${summaries.reduce(
        (sum, item) => sum + item.chunks,
        0
      )}`
    );
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB Atlas");
  }
}

main().catch((error) => {
  console.error("Knowledge ingestion failed:", error);
  process.exitCode = 1;
});
