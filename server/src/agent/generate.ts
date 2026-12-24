import { z } from "zod";
import { ai, GENERATION_MODEL } from "../config/gemini.js";
import type { RetrievedChunk } from "../rag/retriever.js";
import type { AgentResponse } from "./types.js";
import { DESKLY_SYSTEM_PROMPT } from "./prompts.js";
import { withRetry } from "../utils/retry.js";

const AnswerSchema = z.object({
  answer: z.string().min(1),
  status: z.enum([
    "answered",
    "unanswerable",
    "out_of_scope",
  ]),
  citationIds: z.array(z.number().int().positive()),
});

export async function generateAnswer(
  question: string,
  documents: RetrievedChunk[]
): Promise<AgentResponse> {
  const context = documents.map((document, index) => ({
    id: index + 1,
    title: document.title,
    source: document.source,
    section: document.section,
    content: document.content,
  }));

  const result = await withRetry(() =>
    ai.models.generateContent({
      model: GENERATION_MODEL,

      contents: JSON.stringify({
        question,
        policyContext: context,
      }),

      config: {
        systemInstruction: DESKLY_SYSTEM_PROMPT,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            answer: {
              type: "STRING",
            },
            status: {
              type: "STRING",
              enum: [
                "answered",
                "unanswerable",
                "out_of_scope",
              ],
            },
            citationIds: {
              type: "ARRAY",
              items: {
                type: "INTEGER",
              },
            },
          },
          required: [
            "answer",
            "status",
            "citationIds",
          ],
        },
      },
    })
  );

  if (!result.text) {
    throw new Error("Gemini returned an empty response");
  }

  const parsed = AnswerSchema.parse(
    JSON.parse(result.text)
  );

  if (parsed.status !== "answered") {
    return {
      answer:
        parsed.status === "out_of_scope"
          ? "I can help with company HR and IT support questions only."
          : "I couldn't find enough information in the available company policies to answer this question. Please contact HR or IT support.",
      status: parsed.status,
      citations: [],
    };
  }

  const citationIds = [...new Set(parsed.citationIds)];

  const validCitations = citationIds.every(
    (id) => id >= 1 && id <= documents.length
  );

  if (!validCitations || citationIds.length === 0) {
    return {
      answer:
        "I couldn't verify this answer against the available company policies.",
      status: "unanswerable",
      citations: [],
    };
  }

  const citations = citationIds.map((id) => {
    const document = documents[id - 1];

    return {
      id,
      title: document.title,
      source: document.source,
      section: document.section,
      similarity: document.similarity,
    };
  });

  return {
    answer: parsed.answer,
    status: "answered",
    citations,
  };
}