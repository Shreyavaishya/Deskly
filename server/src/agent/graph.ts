
import {
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

import {
  AgentState,
  type AgentStateType,
} from "./state.js";

import { retrieveDocuments } from "../rag/retriever.js";
import { generateAnswer } from "./generate.js";
import type { AgentResponse } from "./types.js";

async function retrieveNode(state: AgentStateType) {
  const documents = await retrieveDocuments(
    state.question,
    4
  );

  return { documents };
}

async function generateNode(state: AgentStateType) {
  const response = await generateAnswer(
    state.question,
    state.documents
  );

  return { response };
}

export const desklyGraph = new StateGraph(AgentState)
  .addNode("retrieve", retrieveNode)
  .addNode("generate", generateNode)
  .addEdge(START, "retrieve")
  .addEdge("retrieve", "generate")
  .addEdge("generate", END)
  .compile();

export async function runDesklyAgent(
  question: string
): Promise<AgentResponse> {
  if (!question.trim()) {
    throw new Error("Question cannot be empty");
  }

  const result = await desklyGraph.invoke({
    question: question.trim(),
  });

  if (!result.response) {
    throw new Error("Agent returned no response");
  }

  return result.response;
}