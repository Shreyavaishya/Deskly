
import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "../config/database.js";
import { chunkDocument } from "./chunker.js";
import { generateEmbedding } from "./embeddings.js";

export async function ingestDocuments(
  documentsPath: string
) {
  const files = (await fs.readdir(documentsPath))
    .filter((file) => file.endsWith(".md"))
    .sort();

  let totalDocuments = 0;
  let totalChunks = 0;

  for (const file of files) {
    console.log(`Processing: ${file}`);

    const content = await fs.readFile(
      path.join(documentsPath, file),
      "utf-8"
    );

    if (!content.trim()) {
      console.warn(`Skipping empty document: ${file}`);
      continue;
    }

    const title =
      content.match(/^# (.+)$/m)?.[1] || file;

    const policyId = content.match(
      /^Policy ID:\s*(HR|IT)-\d+/m
    );

    if (!policyId) {
      throw new Error(`Invalid policy ID in ${file}`);
    }

    const category = policyId[1];
    const chunks = chunkDocument(content);

    if (chunks.length === 0) {
      throw new Error(`No policy sections found in ${file}`);
    }

    const embeddedChunks = [];

    for (const chunk of chunks) {
      const embedding = await generateEmbedding(
        chunk.content,
        "RETRIEVAL_DOCUMENT"
      );

      embeddedChunks.push({
        ...chunk,
        embedding,
      });
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const documentResult = await client.query(
        `
        INSERT INTO policy_documents (
          title, category, source
        )
        VALUES ($1, $2, $3)
        ON CONFLICT (source)
        DO UPDATE SET
          title = EXCLUDED.title,
          category = EXCLUDED.category
        RETURNING id
        `,
        [title, category, file]
      );

      const documentId = documentResult.rows[0].id;

      await client.query(
        "DELETE FROM policy_chunks WHERE document_id = $1",
        [documentId]
      );

      for (const chunk of embeddedChunks) {
        await client.query(
          `
          INSERT INTO policy_chunks (
            document_id,
            content,
            chunk_index,
            embedding
          )
          VALUES ($1, $2, $3, $4::vector)
          `,
          [
            documentId,
            chunk.content,
            chunk.chunkIndex,
            JSON.stringify(chunk.embedding),
          ]
        );
      }

      await client.query("COMMIT");

      totalDocuments++;
      totalChunks += embeddedChunks.length;

      console.log(
        `Saved ${embeddedChunks.length} chunks from ${file}`
      );
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  return {
    totalDocuments,
    totalChunks,
  };
}
