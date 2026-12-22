
import { pool } from "../config/database.js";
import { generateEmbedding } from "./embeddings.js";

export interface RetrievedChunk {
  id: string;
  title: string;
  category: "HR" | "IT";
  source: string;
  section: string;
  content: string;
  similarity: number;
}

export async function retrieveDocuments(
  question: string,
  limit = 4
): Promise<RetrievedChunk[]> {
  const embedding = await generateEmbedding(
    question,
    "RETRIEVAL_QUERY"
  );

  const safeLimit = Math.min(
    Math.max(Math.floor(limit), 1),
    10
  );

  const result = await pool.query(
    `
    SELECT
      c.id,
      d.title,
      d.category,
      d.source,
      c.content,
      1 - (c.embedding <=> $1::vector) AS similarity
    FROM policy_chunks c
    JOIN policy_documents d
      ON d.id = c.document_id
    WHERE c.embedding IS NOT NULL
    ORDER BY c.embedding <=> $1::vector
    LIMIT $2
    `,
    [JSON.stringify(embedding), safeLimit]
  );

  return result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    source: row.source,
    section:
      row.content.match(/^## (.+)$/m)?.[1] ||
      "General",
    content: row.content,
    similarity: Number(row.similarity),
  }));
}
