
import { z } from "zod";
import { callMcpTool } from "../mcp/client.js";
import type { AgentResponse } from "./types.js";
import type { AgentRoute } from "./router.js";

const ProfileSchema = z.object({
  success: z.literal(true),
  employee: z.object({
    employee_code: z.string(),
    full_name: z.string(),
    department: z.string(),
    designation: z.string(),
  }),
});

const BalanceSchema = z.object({
  success: z.literal(true),
  year: z.number(),
  balances: z.array(
    z.object({
      leave_type: z.string(),
      total_days: z.coerce.number(),
      used_days: z.coerce.number(),
      remaining_days: z.coerce.number(),
    })
  ),
});

const ToolContentSchema = z.array(
  z.object({
    type: z.string(),
    text: z.string().optional(),
  })
);

export async function generateMcpAnswer(
  route: AgentRoute
): Promise<AgentResponse> {
  try {
    if (route === "blocked") {
      return {
        status: "blocked",
        answer:
          "I can only provide information associated with your own employee account.",
        citations: [],
      };
    }

    const toolName =
      route === "employee_profile"
        ? "get_employee_profile"
        : "get_leave_balance";

    const result = await callMcpTool(toolName);

    const content = ToolContentSchema.parse(
      result.content
    );

    const text = content.find(
      (item) => item.type === "text"
    )?.text;

    if (!text) {
      throw new Error("Empty MCP response");
    }

    const data = JSON.parse(text);

    if (route === "employee_profile") {
      const { employee } = ProfileSchema.parse(data);

      return {
        status: "answered",
        answer: [
          "Your employee profile:",
          "",
          `- Name: ${employee.full_name}`,
          `- Employee code: ${employee.employee_code}`,
          `- Department: ${employee.department}`,
          `- Designation: ${employee.designation}`,
        ].join("\n"),
        citations: [],
      };
    }

    const leave = BalanceSchema.parse(data);

    const lines = leave.balances.map(
      (balance) =>
        `- ${balance.leave_type}: ${balance.remaining_days} days remaining (${balance.used_days} used out of ${balance.total_days}).`
    );

    return {
      status: "answered",
      answer: [
        `Your leave balances for ${leave.year}:`,
        "",
        ...lines,
        "",
        "Source: Employee leave records via MCP.",
      ].join("\n"),
      citations: [],
    };
  } catch {
    return {
      status: "error",
      answer:
        "I couldn't retrieve your employee records right now. Please try again later.",
      citations: [],
    };
  }
}
