
import { generateEmbedding } from "../rag/embeddings.js";

async function main() {
  try {
    console.log("Testing Gemini embedding...");

    const embedding = await generateEmbedding(
      "How many annual leave days do employees receive?",
      "RETRIEVAL_QUERY"
    );

    console.log("Embedding generated successfully");
    console.log("Dimensions:", embedding.length);
    console.log("Sample values:", embedding.slice(0, 5));
  } catch (error) {
    console.error("Embedding test failed:", error);
    process.exitCode = 1;
  }
}

main();