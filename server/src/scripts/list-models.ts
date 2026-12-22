
import { ai } from "../config/gemini.js";

async function main() {
  try {
    const models = await ai.models.list();

    console.log("Available Gemini generation models:\n");

    for await (const model of models) {
      if (
        model.supportedActions?.includes("generateContent")
      ) {
        console.log(model.name);
      }
    }
  } catch (error) {
    console.error("Failed to list models:", error);
    process.exitCode = 1;
  }
}

main();

