
import {
  listMcpTools,
  callMcpTool,
  closeMcpClient,
} from "../mcp/client.js";

async function main() {
  console.log("\nConnecting to Deskly MCP server...\n");

  const tools = await listMcpTools();

  console.log("Available MCP tools:");

  for (const tool of tools.tools) {
    console.log(`- ${tool.name}`);
  }

  console.log("\nEmployee profile:");

  const employee = await callMcpTool(
    "get_employee_profile"
  );

  console.log(JSON.stringify(employee, null, 2));

  console.log("\nLeave balances:");

  const balances = await callMcpTool(
    "get_leave_balance"
  );

  console.log(JSON.stringify(balances, null, 2));

  console.log("\nMCP integration test passed.");
}

main()
  .catch((error) => {
    console.error("MCP integration test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMcpClient();
  });
