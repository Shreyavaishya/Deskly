
import { runDesklyAgent } from "../agent/graph.js";
import { pool } from "../config/database.js";

const questions = [
  "How many annual leave days do employees receive?",
  "Can I work from home twice a week?",
  "What should I do if my company laptop is stolen?",
  "How much is my annual learning allowance?",
  "What is the minimum password length?",
  "What is the company maternity leave policy?",
  "Who won the FIFA World Cup in 2018?",
];

async function main() {
  try {
    for (const question of questions) {
      console.log("\n" + "=".repeat(60));
      console.log("Question:", question);

      const result = await runDesklyAgent(question);

      console.log("Status:", result.status);
      console.log("Answer:", result.answer);
      console.log(
        "Citations:",
        JSON.stringify(result.citations, null, 2)
      );
    }
  } catch (error) {
    console.error("Agent test failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();