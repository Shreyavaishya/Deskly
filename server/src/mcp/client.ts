
import { Client } from
  "@modelcontextprotocol/sdk/client/index.js";

import { StdioClientTransport } from
  "@modelcontextprotocol/sdk/client/stdio.js";

import { fileURLToPath } from "node:url";
import path from "node:path";

const currentDirectory = path.dirname(
  fileURLToPath(import.meta.url)
);

const mcpDirectory = path.resolve(
  currentDirectory,
  "../../../mcp-server"
);

let connection: Promise<Client> | null = null;

async function connectMcp(): Promise<Client> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [
      path.join(mcpDirectory, "dist", "index.js"),
    ],
    cwd: mcpDirectory,
    stderr: "inherit",

    env: {
      ...(process.env.DATABASE_URL
        ? {
            DATABASE_URL: process.env.DATABASE_URL,
          }
        : {}),

      ...(process.env.DESKLY_EMPLOYEE_CODE
        ? {
            DESKLY_EMPLOYEE_CODE:
              process.env.DESKLY_EMPLOYEE_CODE,
          }
        : {}),
    },
      });

  const client = new Client({
    name: "deskly-backend",
    version: "1.0.0",
  });

  try {
    await client.connect(transport);
    return client;
  } catch (error) {
    await transport.close();
    throw error;
  }
}

export function getMcpClient(): Promise<Client> {
  if (!connection) {
    connection = connectMcp().catch((error) => {
      connection = null;
      throw error;
    });
  }

  return connection;
}

export async function listMcpTools() {
  const client = await getMcpClient();

  return client.listTools();
}

type McpToolName =
  | "get_employee_profile"
  | "get_leave_balance";

export async function callMcpTool(
  name: McpToolName
) {
  const client = await getMcpClient();

  const result = await client.callTool({
    name,
    arguments: {},
  });

  if (result.isError) {
    throw new Error(`MCP tool failed: ${name}`);
  }

  return result;
}

export async function closeMcpClient() {
  if (!connection) return;

  const pending = connection;
  connection = null;

  const client = await pending;
  await client.close();
}
