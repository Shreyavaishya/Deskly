
import { z } from "zod";
import { getMcpClient } from "./client.js";

export const TicketInputSchema = z.object({
  subject: z.string().trim().min(5).max(150),
  description: z.string().trim().min(10).max(2000),
  category: z.enum(["HR", "IT"]),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  confirmed: z.literal(true),
}).strict();

export type TicketInput = z.infer<typeof TicketInputSchema>;

const TicketResultSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  ticket: z.object({
    id: z.string().uuid(),
    subject: z.string(),
    description: z.string(),
    category: z.enum(["HR", "IT"]),
    priority: z.enum(["low", "medium", "high"]),
    status: z.string(),
    created_at: z.string(),
  }),
});

export async function submitSupportTicket(
  input: TicketInput
) {
  const data = TicketInputSchema.parse(input);
  const client = await getMcpClient();

  const result = await client.callTool({
    name: "create_support_ticket",
    arguments: data,
  });

  if (result.isError) {
    throw new Error("Support ticket creation failed.");
  }

  const content = z.array(
    z.object({
      type: z.string(),
      text: z.string().optional(),
    })
  ).parse(result.content);

  const text = content.find(
    (item) => item.type === "text"
  )?.text;

  if (!text) {
    throw new Error("Invalid MCP response.");
  }

  return TicketResultSchema.parse(JSON.parse(text));
}
