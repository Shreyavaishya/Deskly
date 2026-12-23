
import { Router } from "express";
import { z } from "zod";
import { runDesklyAgent } from "../agent/graph.js";

const router = Router();

const ChatRequestSchema = z.object({
  question: z.string().trim().min(1).max(2000),
});

router.post("/", async (req, res) => {
  const parsed = ChatRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Please provide a valid question (1-2000 characters).",
    });
  }

  const startedAt = Date.now();

  try {
    const result = await runDesklyAgent(
      parsed.data.question
    );

    return res.status(200).json({
      success: true,
      data: {
        ...result,
        responseTimeMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error(
      "Chat agent failed:",
      error instanceof Error ? error.name : "UnknownError"
    );

    return res.status(500).json({
      success: false,
      error: "Deskly is temporarily unavailable. Please try again.",
    });
  }
});

export default router;
