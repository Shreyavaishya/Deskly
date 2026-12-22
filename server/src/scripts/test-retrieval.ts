
import { retrieveDocuments } from "../rag/retriever.js";
import { pool } from "../config/database.js";

async function main() {
  const questions = [
    "How many paid holidays can I take as annual leave?",
    "Can I work from home twice a week?",
    "What should I do if my company laptop is stolen?",
    "How much can I spend on online courses?",
    "What is the minimum password length?",
    "What is the company maternity leave policy?",
  ];

  try {
    for (const question of questions) {
      console.log("\n" + "=".repeat(60));
      console.log("Question:", question);

      const results = await retrieveDocuments(question, 3);

      for (const [index, result] of results.entries()) {
        console.log(`\nResult ${index + 1}`);
        console.log("Title:", result.title);
        console.log("Section:", result.section);
        console.log("Source:", result.source);
        console.log(
          "Similarity:",
          result.similarity.toFixed(4)
        );
        console.log(
          "Content:",
          result.content.slice(0, 300)
        );
      }
    }
  } catch (error) {
    console.error("Retrieval test failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
