
import "dotenv/config";

import { McpServer } from
  "@modelcontextprotocol/sdk/server/mcp.js";

import { StdioServerTransport } from
  "@modelcontextprotocol/sdk/server/stdio.js";

import { getEmployeeProfile } from
  "./tools/employee.js";

import { getLeaveBalance } from
  "./tools/leave.js";

import { pool } from
  "./config/database.js";

import {
  createSupportTicket,
  CreateTicketSchema,
} from "./tools/ticket.js";

const server = new McpServer({
  name: "deskly-mcp",
  version: "1.0.0",
});

server.registerTool(
  "get_employee_profile",
  {
    description:
      "Retrieve the current authorized employee's profile.",
    inputSchema: {},
  },
  async () => {
    try {
      const result = await getEmployeeProfile();

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
          },
        ],
        isError: !result.success,
      };
    } catch {
      return {
        content: [
          {
            type: "text",
            text: "Unable to retrieve employee profile.",
          },
        ],
        isError: true,
      };
    }
  }
);

server.registerTool(
  "get_leave_balance",
  {
    description:
      "Retrieve the current authorized employee's leave balances.",
    inputSchema: {},
  },
  async () => {
    try {
      const result = await getLeaveBalance();

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result),
          },
        ],
        isError: !result.success,
      };
    } catch {
      return {
        content: [
          {
            type: "text",
            text: "Unable to retrieve leave balances.",
          },
        ],
        isError: true,
      };
    }
  }
);


server.registerTool(
  "create_support_ticket",
  {
    title: "Create Support Ticket",

    description:
      "Create an HR or IT support ticket for the current employee only after explicit user confirmation. Never include passwords, API keys, or sensitive personal information.",

    inputSchema: CreateTicketSchema.shape,
  },
  async (args) => {
    try {
      const result = await createSupportTicket(args);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(result),
          },
        ],
      };
    } catch {
      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: "Unable to create the support ticket.",
          },
        ],
      };
    }
  }
);

async function main() {
  await pool.query("SELECT 1");

  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("Deskly MCP server connected via stdio");
}

main().catch(async () => {
  console.error("Failed to start Deskly MCP server");
  await pool.end();
  process.exit(1);
});
