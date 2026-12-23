
import { Annotation } from "@langchain/langgraph";

import type { RetrievedChunk } from
  "../rag/retriever.js";

import type { AgentResponse } from "./types.js";
import type { AgentRoute } from "./router.js";

export const AgentState = Annotation.Root({
  question: Annotation<string>(),

  route: Annotation<AgentRoute>({
    reducer: (_, next) => next,
    default: () => "rag",
  }),

  documents: Annotation<RetrievedChunk[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),

  response: Annotation<AgentResponse | null>({
    reducer: (_, next) => next,
    default: () => null,
  }),
});

export type AgentStateType =
  typeof AgentState.State;