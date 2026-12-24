
import { Router } from "express";

import {
  TicketInputSchema,
  submitSupportTicket,
} from "../mcp/tickets.js";

import { detectPromptInjection } from "../guardrails/injection.js";
import { redactPII } from "../guardrails/pii.js";

const router = Router();

router.post("/", async (req, res) => {
  const parsed = TicketInputSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error:
        "Invalid ticket details or missing confirmation.",
    });
  }

  const input = parsed.data;

  const injection = detectPromptInjection(
    `${input.subject}\n${input.description}`
  );

  if (injection.blocked) {
    return res.status(403).json({
      success: false,
      error: "This request was blocked for security reasons.",
    });
  }

  const subject = redactPII(input.subject);
  const description = redactPII(input.description);

  const sanitizedInput = TicketInputSchema.safeParse({
    ...input,
    subject: subject.text,
    description: description.text,
  });

  if (!sanitizedInput.success) {
    return res.status(400).json({
      success: false,
      error: "Please revise the ticket details.",
    });
  }

  try {
    const result = await submitSupportTicket(
      sanitizedInput.data
    );

    return res.status(201).json({
      success: true,
      data: {
        ...result,
        piiRedacted:
          subject.redacted || description.redacted,
      },
    });
  } catch (error) {
    console.error(
      "Ticket creation error:",
      error instanceof Error ? error.name : "UnknownError"
    );

    return res.status(500).json({
      success: false,
      error:
        "Unable to confirm ticket creation. Please contact support before retrying.",
    });
  }
});

export default router;
