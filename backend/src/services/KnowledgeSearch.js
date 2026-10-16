
import OpenAI from "openai";
import KnowledgeChunk from "../models/KnowledgeChunk.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const EMBEDDING_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

const VECTOR_INDEX_NAME = "autoembed_index";

// Initial threshold; validate it against real test questions.
const MIN_RELEVANCE_SCORE = Number(
  process.env.KNOWLEDGE_MIN_SCORE ?? 0.70
);

async function createQueryEmbedding(query) {
  const response = await openai.embeddings.create({
    model: EMBEDDING_MODEL,
    input: query,
  });

  return response.data[0].embedding;
}

async function searchKnowledgeBase(query, topK = 3) {
  if (typeof query !== "string" || !query.trim()) {
    throw new Error("Search query must be a non-empty string");
  }

  const safeTopK = Math.max(
    1,
    Math.min(Number.parseInt(topK, 10) || 3, 10)
  );

  const queryEmbedding = await createQueryEmbedding(query.trim());

  // Search MongoDB Atlas Vector Search.
  const results = await KnowledgeChunk.aggregate([
    {
      $vectorSearch: {
        index: VECTOR_INDEX_NAME,
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 100,
        limit: safeTopK,
      },
    },
    {
      $project: {
        _id: 0,
        source: 1,
        title: 1,
        chunkIndex: 1,
        text: 1,
        score: { $meta: "vectorSearchScore" },
      },
    },
  ]);

  // Keep only chunks that pass our initial relevance threshold.
  const relevantResults = results.filter(
    (result) =>
      typeof result.score === "number" &&
      result.score >= MIN_RELEVANCE_SCORE
  );

  return {
    found: relevantResults.length > 0,
    results: relevantResults,
    bestScore: results[0]?.score ?? null,
  };
}

export { searchKnowledgeBase };
