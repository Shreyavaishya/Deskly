
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "../config/database.js";
import { ingestDocuments } from "../rag/ingestion.js";

async function main() {
  try {
    const currentDir = path.dirname(
      fileURLToPath(import.meta.url)
    );

    const documentsPath = path.resolve(
      currentDir,
      "../../../documents"
    );

    console.log("Starting document ingestion...");
    console.log("Documents path:", documentsPath);

    const result = await ingestDocuments(documentsPath);

    console.log("\nIngestion completed successfully!");
    console.log("Documents:", result.totalDocuments);
    console.log("Chunks:", result.totalChunks);
  } catch (error) {
    console.error("Ingestion failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
