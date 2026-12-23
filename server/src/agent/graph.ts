import { detectPromptInjection } from
  "../guardrails/injection.js";

import { redactPII } from
  "../guardrails/pii.js";

import {
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

import {
  AgentState,
  type AgentStateType,
} from "./state.js";

import { retrieveDocuments } from
  "../rag/retriever.js";

import { generateAnswer } from "./generate.js";
import { routeQuestion } from "./router.js";
import { generateMcpAnswer } from "./mcp-node.js";

import type { AgentResponse } from "./types.js";

async function routeNode(
  state: AgentStateType
) {
  return {
    route: routeQuestion(state.question),
  };
}

async function retrieveNode(
  state: AgentStateType
) {
  const documents = await retrieveDocuments(
    state.question,
    4
  );

  return { documents };
}

async function generateNode(
  state: AgentStateType
) {
  const response = await generateAnswer(
    state.question,
    state.documents
  );

  return { response };
}

async function mcpNode(
  state: AgentStateType
) {
  const response = await generateMcpAnswer(
    state.route
  );

  return { response };
}

export const desklyGraph =
  new StateGraph(AgentState)
    .addNode("router", routeNode)
    .addNode("retrieve", retrieveNode)
    .addNode("generate", generateNode)
    .addNode("mcp", mcpNode)

    .addEdge(START, "router")

    .addConditionalEdges(
      "router",
      (state) =>
        state.route === "rag"
          ? "retrieve"
          : "mcp",
      {
        retrieve: "retrieve",
        mcp: "mcp",
      }
    )

    .addEdge("retrieve", "generate")
    .addEdge("generate", END)
    .addEdge("mcp", END)

    .compile();


export async function runDesklyAgent(
  question: string
): Promise<AgentResponse> {
  const trimmedQuestion = question.trim();

  if (!trimmedQuestion) {
    throw new Error("Question is required");
  }

  // Security layer 1: Prompt injection detection
  const injection = detectPromptInjection(
    trimmedQuestion
  );

  if (injection.blocked) {
    return {
      status: "blocked",
      answer:
        "I cannot process this request because it violates Deskly's security policies. Please ask a company HR or IT support question.",
      citations: [],
    };
  }

  // Security layer 2: PII redaction
  const sanitized = redactPII(trimmedQuestion);

  // Security layer 3: LangGraph routing
  const result = await desklyGraph.invoke({
    question: sanitized.text,
  });

  if (!result.response) {
    throw new Error(
      "Agent did not generate a response"
    );
  }

  // Security layer 4: Output redaction
  const safeAnswer = redactPII(
    result.response.answer
  );

  return {
    ...result.response,
    answer: safeAnswer.text,
  };
}