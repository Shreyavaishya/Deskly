
import {
  ai,
  EMBEDDING_MODEL,
  EMBEDDING_DIMENSIONS,
} from "../config/gemini.js";

export async function generateEmbedding(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" =
    "RETRIEVAL_DOCUMENT"
): Promise<number[]> {
  if (!text.trim()) {
    throw new Error("Cannot embed empty text");
  }

  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: text,
    config: {
      taskType,
      outputDimensionality: EMBEDDING_DIMENSIONS,
    },
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding) {
    throw new Error("Gemini returned no embedding");
  }

  if (embedding.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Expected ${EMBEDDING_DIMENSIONS} dimensions, received ${embedding.length}`
    );
  }

  if (!embedding.every(Number.isFinite)) {
    throw new Error("Embedding contains invalid values");
  }

  return embedding;
}