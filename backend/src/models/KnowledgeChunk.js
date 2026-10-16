import mongoose from "mongoose";

const knowledgeChunkSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    chunkIndex: {
      type: Number,
      required: true,
      min: 0,
    },

    text: {
      type: String,
      required: true,
    },

    embedding: {
      type: [Number],
      required: true,
      validate: {
        validator: (values) => values.length === 1536,
        message: "Embedding must contain 1536 dimensions",
      },
    },
  },
  {
    timestamps: true,
    collection: "knowledge_chunks",
  },
);

// Prevent duplicate chunk numbers for the same source.
knowledgeChunkSchema.index({ source: 1, chunkIndex: 1 }, { unique: true });

export default mongoose.model("KnowledgeChunk", knowledgeChunkSchema);
