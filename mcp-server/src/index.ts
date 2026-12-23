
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
